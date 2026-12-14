// @vitest-environment node
import { apiErrors } from '@repo/api';
import { APIError } from 'better-auth/api';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { POST as setPassword } from '@/app/api/admin-users/[id]/password/route';
import { PATCH } from '@/app/api/admin-users/[id]/route';
import { GET as getMe } from '@/app/api/admin-users/me/route';
import { POST as createUser, GET as listUsers } from '@/app/api/admin-users/route';
import { auth, requireAdmin } from '@/lib/auth';

const findUserById = vi.fn();

vi.mock('server-only', () => ({}));
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn() }));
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
    expect(requireAdmin).toHaveBeenCalledWith(expect.any(Headers), ['super_admin']);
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
    expect(requireAdmin).toHaveBeenCalledWith(expect.any(Headers), ['super_admin']);
    expect(await read(response)).toEqual({ data: { ok: true } });
    expect(api.setUserPassword.mock.calls[0]?.[0]).toMatchObject({
      body: { userId: ID, newPassword: 'Newpass123!' },
    });
    expect(api.revokeUserSessions.mock.calls[0]?.[0]).toMatchObject({ body: { userId: ID } });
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
