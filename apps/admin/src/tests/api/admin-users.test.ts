// @vitest-environment node
import { apiErrors } from '@repo/api';
import { Cohort, Schedule } from '@repo/db';
import { APIError } from 'better-auth/api';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { POST as setPassword } from '@/app/api/admin-users/[id]/password/route';
import { DELETE as deleteUser, PATCH } from '@/app/api/admin-users/[id]/route';
import { GET as getMe } from '@/app/api/admin-users/me/route';
import { POST as createUser, GET as listUsers } from '@/app/api/admin-users/route';
import { auth, requireAdmin } from '@/lib/auth';
import { recordAudit } from '@/lib/server/audit';

const findUserById = vi.fn();
const collections = {
  admin_user: { updateOne: vi.fn() },
  admin_account: { deleteMany: vi.fn() },
  admin_session: { deleteMany: vi.fn() },
};
const transaction = vi.fn(async (run: (session: unknown) => Promise<void>) => run('tx'));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/server/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn() }));
vi.mock('@repo/db', () => ({
  connectDB: async () => ({ connection: { transaction } }),
  getMongoDb: () => ({ collection: (name: keyof typeof collections) => collections[name] }),
  toObjectId: (id: string) => id,
  Cohort: { updateMany: vi.fn() },
  Schedule: { deleteMany: vi.fn() },
}));
vi.mock('@/lib/server/role-permissions', () => ({
  getPermissionsOf: vi.fn(async () => ['CMS']),
}));
vi.mock('@/lib/auth', () => ({
  requireAdmin: vi.fn(),
  auth: {
    $context: Promise.resolve({
      internalAdapter: { findUserById: (id: string) => findUserById(id) },
    }),
    api: {
      listUsers: vi.fn(),
      createUser: vi.fn(),
      setRole: vi.fn(),
      banUser: vi.fn(),
      unbanUser: vi.fn(),
      setUserPassword: vi.fn(),
      revokeUserSessions: vi.fn(),
    },
  },
}));

const api = vi.mocked(auth.api);
const ctx = (params: Record<string, string> = {}) => ({ params: Promise.resolve(params) });
const json = (method: string, body: unknown) =>
  new Request('http://localhost/api/admin-users', { method, body: JSON.stringify(body) });
const read = async (response: Response) =>
  (await response.json()) as { data?: unknown; error?: { code: string; message: string } };

const ID = '0123456789abcdef01234567';
const createdAt = new Date('2026-12-13T00:00:00Z');
const manager = { id: ID, email: 'm@example.com', name: '매니저', role: 'manager', createdAt };
const loginAs = (user: Record<string, unknown>, role = 'super_admin') =>
  vi.mocked(requireAdmin).mockResolvedValue({ session: { user }, role } as never);

const expectAudit = (summary: string) =>
  expect(recordAudit).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ role: 'super_admin' }),
    { action: 'ADMIN_USER', targetId: ID, summary },
  );

beforeEach(() => {
  vi.clearAllMocks();
  loginAs({ id: 'aaaaaaaaaaaaaaaaaaaaaaaa', email: 's@example.com', name: '관리자', isDemo: true });
});

describe('GET /api/admin-users/me', () => {
  it('본인 정보와 역할', async () => {
    const response = await getMe(new Request('http://localhost'), ctx());
    expect(await read(response)).toEqual({
      data: {
        id: 'aaaaaaaaaaaaaaaaaaaaaaaa',
        email: 's@example.com',
        name: '관리자',
        role: 'super_admin',
        isDemo: true,
        permissions: ['CMS'],
      },
    });
  });

  it('로그인하지 않으면 401', async () => {
    vi.mocked(requireAdmin).mockRejectedValue(apiErrors.unauthenticated());
    expect((await getMe(new Request('http://localhost'), ctx())).status).toBe(401);
  });
});

describe('GET·POST /api/admin-users', () => {
  it('목록은 super_admin만, 생성순으로 요청하고 active = !banned', async () => {
    api.listUsers.mockResolvedValue({ users: [{ ...manager, banned: true }], total: 1 } as never);
    const response = await listUsers(new Request('http://localhost'), ctx());
    expect(requireAdmin).toHaveBeenCalledWith(expect.any(Headers), 'super_admin');
    expect(api.listUsers.mock.calls[0]?.[0]).toMatchObject({
      query: { sortBy: 'createdAt', sortDirection: 'asc', limit: 1000 },
    });
    expect(await read(response)).toEqual({
      data: [{ ...manager, isDemo: false, active: false, createdAt: createdAt.toISOString() }],
    });
  });

  const createBody = {
    email: 'New@Example.com',
    name: '새 관리자',
    role: 'admin',
    tempPassword: 'Abcdefgh1!',
  };

  it('생성하면 201, 이메일은 소문자', async () => {
    api.createUser.mockResolvedValue({ user: { ...manager, role: 'admin' } } as never);
    const response = await createUser(json('POST', createBody), ctx());
    expect(response.status).toBe(201);
    expect(api.createUser.mock.calls[0]?.[0]).toMatchObject({
      body: { email: 'new@example.com', password: 'Abcdefgh1!', role: 'admin' },
    });
    expectAudit('관리자 계정 1개 생성 (매니저)');
  });

  it('super_admin 역할로는 만들 수 없다 → 400', async () => {
    const response = await createUser(json('POST', { ...createBody, role: 'super_admin' }), ctx());
    expect(response.status).toBe(400);
  });

  it('이미 있는 이메일 → 409 EMAIL_TAKEN', async () => {
    api.createUser.mockRejectedValue(
      APIError.from('BAD_REQUEST', {
        code: 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL',
        message: 'User already exists. Use another email.',
      }),
    );
    const response = await createUser(json('POST', createBody), ctx());
    expect(response.status).toBe(409);
    expect((await read(response)).error).toEqual({
      code: 'EMAIL_TAKEN',
      message: '이미 사용 중인 이메일입니다.',
    });
    expect(recordAudit).not.toHaveBeenCalled();
  });
});

describe('PATCH /api/admin-users/[id]', () => {
  const patch = (body: unknown) => PATCH(json('PATCH', body), ctx({ id: ID }));

  it('역할·비활성 변경 후 바뀐 계정을 돌려준다', async () => {
    findUserById
      .mockResolvedValueOnce(manager)
      .mockResolvedValueOnce({ ...manager, role: 'admin', banned: true });
    const response = await patch({ role: 'admin', active: false });
    expect(response.status).toBe(200);
    expect(api.setRole.mock.calls[0]?.[0]).toMatchObject({ body: { userId: ID, role: 'admin' } });
    expect(api.banUser.mock.calls[0]?.[0]).toMatchObject({ body: { userId: ID } });
    expect((await read(response)).data).toMatchObject({ role: 'admin', active: false });
    expectAudit('관리자 계정 1개 역할·활성 변경 (매니저)');
  });

  it.each([
    [{ role: 'admin' }, '역할 변경'],
    [{ active: true }, '활성화'],
    [{ active: false }, '비활성화'],
  ])('%j 감사 로그는 "%s"', async (body, label) => {
    findUserById.mockResolvedValue(manager);
    await patch(body);
    expectAudit(`관리자 계정 1개 ${label} (매니저)`);
  });

  it('active true면 unban', async () => {
    findUserById.mockResolvedValue(manager);
    await patch({ active: true });
    expect(api.unbanUser).toHaveBeenCalled();
    expect(api.banUser).not.toHaveBeenCalled();
  });

  it('데모 계정 대상 → 403 DEMO_ACCOUNT_LOCKED', async () => {
    findUserById.mockResolvedValue({ ...manager, isDemo: true });
    const response = await patch({ active: false });
    expect(response.status).toBe(403);
    expect((await read(response)).error?.code).toBe('DEMO_ACCOUNT_LOCKED');
    expect(api.banUser).not.toHaveBeenCalled();
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it('super_admin 대상 → 403 FORBIDDEN', async () => {
    findUserById.mockResolvedValue({ ...manager, role: 'super_admin' });
    const response = await patch({ role: 'admin' });
    expect((await read(response)).error?.code).toBe('FORBIDDEN');
    expect(api.setRole).not.toHaveBeenCalled();
  });

  it('없는 계정 → 404', async () => {
    findUserById.mockResolvedValue(null);
    expect((await patch({ role: 'admin' })).status).toBe(404);
  });

  it('바꿀 값이 없으면 400', async () => {
    expect((await patch({})).status).toBe(400);
  });
});

describe('POST /api/admin-users/[id]/password', () => {
  const post = (body: unknown) => setPassword(json('POST', body), ctx({ id: ID }));
  const body = { newPassword: 'Newpass123!' };

  it('super_admin만, 비밀번호를 바꾸고 대상 계정의 모든 세션을 끊는다', async () => {
    findUserById.mockResolvedValue(manager);
    const response = await post(body);
    expect(requireAdmin).toHaveBeenCalledWith(expect.any(Headers), 'super_admin');
    expect(await read(response)).toEqual({ data: { ok: true } });
    expect(api.setUserPassword.mock.calls[0]?.[0]).toMatchObject({
      body: { userId: ID, newPassword: 'Newpass123!' },
    });
    expect(api.revokeUserSessions.mock.calls[0]?.[0]).toMatchObject({ body: { userId: ID } });
    expectAudit('관리자 계정 1개 비밀번호 변경 (매니저)');
  });

  it('admin·manager가 부르면 403 FORBIDDEN', async () => {
    vi.mocked(requireAdmin).mockRejectedValue(apiErrors.forbidden());
    const response = await post(body);
    expect(response.status).toBe(403);
    expect(api.setUserPassword).not.toHaveBeenCalled();
  });

  it('없는 계정 → 404', async () => {
    findUserById.mockResolvedValue(null);
    expect((await post(body)).status).toBe(404);
  });

  it('데모 계정 대상 → 403 DEMO_ACCOUNT_LOCKED', async () => {
    findUserById.mockResolvedValue({ ...manager, isDemo: true });
    const response = await post(body);
    expect((await read(response)).error?.code).toBe('DEMO_ACCOUNT_LOCKED');
    expect(api.setUserPassword).not.toHaveBeenCalled();
  });

  it('super_admin 대상 → 403 FORBIDDEN', async () => {
    findUserById.mockResolvedValue({ ...manager, role: 'super_admin' });
    const response = await post(body);
    expect((await read(response)).error?.code).toBe('FORBIDDEN');
    expect(api.setUserPassword).not.toHaveBeenCalled();
  });

  it('새 비밀번호가 규칙에 맞지 않으면 400', async () => {
    expect((await post({ newPassword: 'short' })).status).toBe(400);
  });
});

describe('GET /api/admin-users 삭제한 계정', () => {
  it('삭제한 계정은 목록에 없다', async () => {
    api.listUsers.mockResolvedValue({
      users: [manager, { ...manager, id: 'bbbbbbbbbbbbbbbbbbbbbbbb', deletedAt: createdAt }],
      total: 2,
    } as never);
    const body = await read(await listUsers(new Request('http://localhost'), ctx()));
    expect((body.data as { id: string }[]).map((user) => user.id)).toEqual([ID]);
  });
});

describe('DELETE /api/admin-users/[id]', () => {
  const remove = () =>
    deleteUser(new Request('http://localhost', { method: 'DELETE' }), ctx({ id: ID }));

  it('이름만 남기고 지운다: 로그인 정보·세션 삭제, 담당 기수에서 빼고 연차·병가 삭제 (한 트랜잭션)', async () => {
    findUserById.mockResolvedValue(manager);
    const response = await remove();
    expect(response.status).toBe(200);
    expect(await read(response)).toEqual({ data: { ok: true } });
    expect(requireAdmin).toHaveBeenCalledWith(expect.any(Headers), 'super_admin');
    expect(transaction).toHaveBeenCalledTimes(1);
    // 지우기 전 이름("(삭제됨)" 없음)
    expectAudit('관리자 계정 1개 삭제 (매니저)');
    expect(collections.admin_user.updateOne.mock.calls[0]?.slice(0, 2)).toEqual([
      { _id: ID },
      {
        $set: {
          deletedAt: expect.any(Date),
          email: `deleted+${ID}@deleted.local`,
          name: '매니저(삭제됨)',
          updatedAt: expect.any(Date),
        },
      },
    ]);
    expect(collections.admin_account.deleteMany).toHaveBeenCalledWith(
      { userId: ID },
      { session: 'tx' },
    );
    expect(collections.admin_session.deleteMany).toHaveBeenCalledWith(
      { userId: ID },
      { session: 'tx' },
    );
    expect(Cohort.updateMany).toHaveBeenCalledWith(
      { $or: [{ classManagerIds: ID }, { adminIds: ID }] },
      { $pull: { classManagerIds: ID, adminIds: ID } },
      { session: 'tx' },
    );
    expect(Schedule.deleteMany).toHaveBeenCalledWith(
      { type: 'LEAVE', adminUserId: ID },
      { session: 'tx' },
    );
  });

  it('없는 계정·이미 삭제한 계정 → 404, 데모 → 403 DEMO_ACCOUNT_LOCKED, super_admin → 403 FORBIDDEN', async () => {
    findUserById.mockResolvedValueOnce(null);
    expect((await remove()).status).toBe(404);
    findUserById.mockResolvedValueOnce({ ...manager, deletedAt: createdAt });
    expect((await remove()).status).toBe(404);
    findUserById.mockResolvedValueOnce({ ...manager, isDemo: true });
    expect((await read(await remove())).error?.code).toBe('DEMO_ACCOUNT_LOCKED');
    findUserById.mockResolvedValueOnce({ ...manager, role: 'super_admin' });
    expect((await read(await remove())).error?.code).toBe('FORBIDDEN');
    expect(transaction).not.toHaveBeenCalled();
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it('admin·manager가 부르면 403', async () => {
    vi.mocked(requireAdmin).mockRejectedValue(apiErrors.forbidden());
    expect((await remove()).status).toBe(403);
  });

  it('삭제한 계정은 PATCH·비밀번호 변경도 404', async () => {
    findUserById.mockResolvedValue({ ...manager, deletedAt: createdAt });
    const patched = await PATCH(json('PATCH', { role: 'admin' }), ctx({ id: ID }));
    expect(patched.status).toBe(404);
    const password = await setPassword(
      json('POST', { newPassword: 'Newpass123!' }),
      ctx({ id: ID }),
    );
    expect(password.status).toBe(404);
  });
});
