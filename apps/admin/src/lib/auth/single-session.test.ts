// @vitest-environment node
import { memoryAdapter } from 'better-auth/adapters/memory';
import { hashPassword } from 'better-auth/crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { auth } from './auth';

type Row = Record<string, unknown>;

// 진짜 Better Auth 로그인 흐름을 메모리 DB로 돌린다
const db = vi.hoisted(() => ({}) as Record<string, Row[]>);

vi.mock('server-only', () => ({}));
vi.mock('@repo/db', () => ({ getMongoClient: vi.fn(), getMongoDb: vi.fn() }));
vi.mock('@better-auth/mongo-adapter', () => ({ mongodbAdapter: () => memoryAdapter(db) }));
vi.mock('./login-failures', () => ({ checkLoginBlocked: vi.fn(), recordLoginResult: vi.fn() }));

const PASSWORD = 'Fake-admin-1';

const signIn = async (id: string, password = PASSWORD) => {
  const response = await auth.api.signInEmail({
    body: { email: `${id}@example.com`, password },
    asResponse: true,
  });
  const cookie = response.headers.getSetCookie().map((item) => item.split(';')[0]);
  return { status: response.status, headers: new Headers({ cookie: cookie.join('; ') }) };
};
/** 이 세션으로 요청하면 누구인지. 끊긴 세션은 null이고, requireAdmin이 401로 바꾼다 */
const whoIs = async ({ headers }: { headers: Headers }) =>
  (await auth.api.getSession({ headers }))?.user.id ?? null;

beforeEach(async () => {
  const password = await hashPassword(PASSWORD);
  const now = new Date();
  const base = { emailVerified: false, createdAt: now, updatedAt: now };
  Object.assign(db, {
    admin_user: ['kim', 'lee', 'demo'].map((id) => ({
      ...base,
      id,
      name: id,
      email: `${id}@example.com`,
      role: 'admin',
      isDemo: id === 'demo',
    })),
    admin_account: ['kim', 'lee', 'demo'].map((id) => ({
      ...base,
      id: `account-${id}`,
      accountId: id,
      userId: id,
      providerId: 'credential',
      password,
    })),
    admin_session: [],
    admin_verification: [],
    admin_rate_limit: [],
  });
});

describe('관리자 동시 로그인 차단 (02번)', () => {
  it('다시 로그인하면 이전 세션은 끊기고 새 세션만 남는다', async () => {
    const first = await signIn('kim');
    expect(await whoIs(first)).toBe('kim');

    const second = await signIn('kim');
    expect(await whoIs(first)).toBeNull();
    expect(await whoIs(second)).toBe('kim');
  });

  it('데모 계정은 여러 방문자가 함께 쓰므로 두 세션 모두 남는다', async () => {
    const first = await signIn('demo');
    const second = await signIn('demo');
    expect(await whoIs(first)).toBe('demo');
    expect(await whoIs(second)).toBe('demo');
  });

  it('비밀번호가 틀린 로그인은 기존 세션을 끊지 않는다', async () => {
    const first = await signIn('kim');
    expect((await signIn('kim', 'Wrong-pass-1')).status).toBe(401);
    expect(await whoIs(first)).toBe('kim');
  });

  it('다른 관리자의 세션은 그대로다', async () => {
    const lee = await signIn('lee');
    await signIn('kim');
    await signIn('kim');
    expect(await whoIs(lee)).toBe('lee');
  });
});
