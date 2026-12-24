// @vitest-environment node
import { AuditLog, OperationSettings } from '@repo/db';
import { ADMIN_PERMISSIONS, DEFAULT_ROLE_PERMISSIONS } from '@repo/db/constants';
import { redirect } from 'next/navigation';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET as getMe } from '@/app/api/admin-users/me/route';
import { GET as getPermissions, PUT as putPermissions } from '@/app/api/role-permissions/route';
import { GET as getSettings, PUT as putSettings } from '@/app/api/settings/route';
import { POST as dropStudent } from '@/app/api/students/[id]/drop/route';
import { POST as addMemo } from '@/app/api/students/[id]/memos/route';
import { GET as listStudents } from '@/app/api/students/route';
import { requireAdmin, requirePageAccess } from '@/lib/auth';
import { auth } from '@/lib/auth/auth';

// requireAdmin과 Mongoose 모델은 진짜를 쓰고, 세션과 MongoDB 컬렉션만 가짜로 바꾼다
vi.mock('server-only', () => ({}));
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn(), captureMessage: vi.fn() }));
vi.mock('next/headers', () => ({ headers: vi.fn(async () => new Headers()) }));
// 진짜 redirect처럼 던져서 뒤 코드가 실행되지 않게 한다
vi.mock('next/navigation', () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`이동 ${url}`);
  }),
}));
vi.mock('@/lib/auth/auth', () => ({ auth: { api: { getSession: vi.fn() } } }));
vi.mock('@/lib/server/students', () => ({
  addStudentMemo: vi.fn(),
  dropStudent: vi.fn(),
  listStudents: async () => ({ data: [], page: { page: 1, limit: 20, total: 0, totalPages: 0 } }),
  toDetail: vi.fn(),
}));
vi.mock('@repo/db', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@repo/db')>()),
  connectDB: vi.fn(),
}));

const ADMIN = 'eeeeeeeeeeeeeeeeeeeeeeee';
const DOC_ID = 'cccccccccccccccccccccccc';
const DEFAULT_CRITERIA = { attendanceRateMin: 80, consecutiveAbsenceAlert: 3, lateCountAlert: 4 };
const criteria = { attendanceRateMin: 70, consecutiveAbsenceAlert: 2, lateCountAlert: 5 };

type Doc = Record<string, unknown>;
let saved: Doc | null;
const findOne = vi.spyOn(OperationSettings.collection, 'findOne');
const findOneAndUpdate = vi.spyOn(OperationSettings.collection, 'findOneAndUpdate');

const loginAs = (role: string | null) =>
  vi.mocked(auth.api.getSession).mockResolvedValue(
    (role && {
      user: { id: ADMIN, email: 'a@example.com', name: '홍길동', role, isDemo: false },
    }) as never,
  );
const ctx = (params = {}) => ({ params: Promise.resolve(params) }) as never;
const send = (method: string, body?: unknown) =>
  new Request('http://localhost/api', { method, body: body ? JSON.stringify(body) : undefined });
const read = async (response: Response) => (await response.json()) as { data: Doc; error: Doc };

beforeEach(() => {
  vi.clearAllMocks();
  saved = null;
  findOne.mockImplementation((async () => saved) as never);
  findOneAndUpdate.mockImplementation((async (_filter: Doc, update: Record<string, Doc>) => {
    saved = { ...(saved ?? { _id: DOC_ID, ...update.$setOnInsert }), ...update.$set };
    return saved;
  }) as never);
  vi.spyOn(AuditLog, 'create').mockResolvedValue([] as never);
  loginAs('super_admin');
});

describe('/api/role-permissions', () => {
  it('저장한 적이 없으면 admin은 13개, manager는 4개', async () => {
    const { data } = await read(await getPermissions(send('GET'), ctx()));
    expect(data).toEqual({
      admin: [...ADMIN_PERMISSIONS],
      manager: ['BOARD', 'MEMBERS', 'ATTENDANCE', 'INQUIRIES'],
    });
    expect(data.admin).toHaveLength(13);
  });

  it('저장된 빈 배열은 기본값이 아니라 권한 없음이다', async () => {
    const empty = { admin: [], manager: [] };
    const response = await putPermissions(send('PUT', empty), ctx());
    expect(await read(response)).toEqual({ data: empty });
    expect(await read(await getPermissions(send('GET'), ctx()))).toEqual({ data: empty });
    expect(AuditLog.create).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        action: 'SETTINGS',
        targetId: DOC_ID,
        summary: '역할별 권한 변경',
      }),
    );
  });

  it('보기 없이 수정만 있거나 없는 권한이면 400이고 저장하지 않는다', async () => {
    const editOnly = { admin: [], manager: ['STUDENTS_EDIT'] };
    const response = await putPermissions(send('PUT', editOnly), ctx());
    expect(response.status).toBe(400);
    expect((await read(response)).error).toMatchObject({
      code: 'VALIDATION_ERROR',
      fields: { manager: '수강생 정보 수정은 보기 권한이 있어야 합니다.' },
    });
    const unknown = { admin: ['SETTINGS'], manager: [] };
    expect((await putPermissions(send('PUT', unknown), ctx())).status).toBe(400);
    expect(findOneAndUpdate).not.toHaveBeenCalled();
    expect(AuditLog.create).not.toHaveBeenCalled();
  });

  it.each(['admin', 'manager'])('%s는 모든 권한이 있어도 403', async (role) => {
    loginAs(role);
    saved = { rolePermissions: { admin: ADMIN_PERMISSIONS, manager: ADMIN_PERMISSIONS } };
    expect((await getPermissions(send('GET'), ctx())).status).toBe(403);
    const response = await putPermissions(send('PUT', DEFAULT_ROLE_PERMISSIONS), ctx());
    expect(response.status).toBe(403);
    expect(findOneAndUpdate).not.toHaveBeenCalled();
  });
});

describe('운영 설정과 같은 문서를 쓴다', () => {
  const permissions = { admin: ['CMS'], manager: [] };

  it('권한을 먼저 저장해도 위험 신호 기준은 기본값', async () => {
    await putPermissions(send('PUT', permissions), ctx());
    expect(saved).toMatchObject(DEFAULT_CRITERIA);
    expect(await read(await getSettings(send('GET'), ctx()))).toEqual({ data: DEFAULT_CRITERIA });
  });

  it('운영 설정을 먼저 저장해도 권한은 저장한 적 없는 상태로 남는다', async () => {
    await putSettings(send('PUT', criteria), ctx());
    expect(saved).not.toHaveProperty('rolePermissions');
    expect(await read(await getPermissions(send('GET'), ctx()))).toEqual({
      data: DEFAULT_ROLE_PERMISSIONS,
    });
  });

  it('번갈아 저장해도 서로 지우지 않는다', async () => {
    await putPermissions(send('PUT', permissions), ctx());
    await putSettings(send('PUT', criteria), ctx());
    expect(await read(await getPermissions(send('GET'), ctx()))).toEqual({ data: permissions });
    await putPermissions(send('PUT', { admin: [], manager: ['CMS'] }), ctx());
    expect(await read(await getSettings(send('GET'), ctx()))).toEqual({ data: criteria });
  });
});

describe('requireAdmin', () => {
  const access = (value?: Parameters<typeof requireAdmin>[1]) =>
    requireAdmin(new Headers(), value).then(
      () => 200,
      (error: { status: number }) => error.status,
    );

  it('여러 권한은 하나라도 있으면 통과하고, 저장하면 다음 요청부터 적용된다', async () => {
    loginAs('manager');
    expect(await access(['COHORTS_EDIT', 'SCHEDULES_EDIT'])).toBe(403);
    saved = { rolePermissions: { admin: [], manager: ['SCHEDULES_EDIT'] } };
    expect(await access(['COHORTS_EDIT', 'SCHEDULES_EDIT'])).toBe(200);
    expect(await access('COHORTS_EDIT')).toBe(403);
    expect(await access('super_admin')).toBe(403);
  });

  it('super_admin이거나 access가 없으면 권한을 읽지 않는다', async () => {
    saved = { rolePermissions: { admin: [], manager: [] } };
    expect(await access('CMS')).toBe(200);
    expect(await access('super_admin')).toBe(200);
    loginAs('manager');
    expect(await access()).toBe(200);
    expect(findOne).not.toHaveBeenCalled();
  });

  it('비로그인은 401, 모르는 역할은 403', async () => {
    loginAs(null);
    expect(await access()).toBe(401);
    loginAs('user');
    expect(await access()).toBe(403);
  });

  it('manager에 STUDENTS_VIEW만 켜면 조회는 되고 하차·메모는 403', async () => {
    loginAs('manager');
    expect((await listStudents(send('GET'), ctx())).status).toBe(403);

    saved = { rolePermissions: { admin: [], manager: ['STUDENTS_VIEW'] } };
    expect((await listStudents(send('GET'), ctx())).status).toBe(200);
    const drop = { type: 'DROP_OUT', reason: '개인 사정', droppedOn: '2026-12-01' };
    expect((await dropStudent(send('POST', drop), ctx({ id: DOC_ID }))).status).toBe(403);
    const memo = send('POST', { content: '메모' });
    expect((await addMemo(memo, ctx({ id: DOC_ID }))).status).toBe(403);
  });
});

describe('GET /api/admin-users/me의 permissions', () => {
  const permissionsOf = async (role: string) => {
    loginAs(role);
    return (await read(await getMe(send('GET'), ctx()))).data.permissions;
  };

  it('super_admin은 저장된 값과 상관없이 전부, 나머지는 자기 역할의 권한', async () => {
    saved = { rolePermissions: { admin: ['CMS'], manager: [] } };
    expect(await permissionsOf('super_admin')).toEqual([...ADMIN_PERMISSIONS]);
    expect(await permissionsOf('admin')).toEqual(['CMS']);
    expect(await permissionsOf('manager')).toEqual([]);
  });
});

describe('requirePageAccess', () => {
  it('세션이 없으면 로그인 화면으로, 권한이 없으면 대시보드로 보낸다', async () => {
    loginAs(null);
    await expect(requirePageAccess('CMS')).rejects.toThrow('이동 /login');
    loginAs('manager');
    await expect(requirePageAccess('CMS')).rejects.toThrow('이동 /');
    expect(redirect).toHaveBeenLastCalledWith('/');
    vi.mocked(redirect).mockClear();
    loginAs('admin');
    expect(await requirePageAccess('CMS')).toMatchObject({ role: 'admin' });
    expect(redirect).not.toHaveBeenCalled();
  });
});
