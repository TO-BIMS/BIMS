// @vitest-environment node
import { connectDB } from '@repo/db';
import { memoryAdapter } from 'better-auth/adapters/memory';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { adminAuthHandler, auth, getAdminSession } from '.';

const db = vi.hoisted(() => ({}) as Record<string, unknown[]>);

vi.mock('server-only', () => ({}));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  getMongoClient: vi.fn(),
  getMongoDb: vi.fn(),
}));
vi.mock('@better-auth/mongo-adapter', () => ({ mongodbAdapter: () => memoryAdapter(db) }));

const callHandler = (method: 'GET' | 'POST', path: string) =>
  adminAuthHandler[method](
    new Request(`http://localhost/api/auth/${path}`, {
      method,
      headers: { 'x-forwarded-for': '203.0.113.7' },
    }),
  );

beforeEach(() => {
  vi.mocked(connectDB).mockReset();
  Object.assign(db, {
    admin_user: [],
    admin_account: [],
    admin_session: [],
    admin_verification: [],
    admin_rate_limit: [],
  });
});

describe('관리자 인증의 DB 연결', () => {
  it('세션 확인: 연결에 실패하면 조회하지 않고, 다음 요청에서 다시 연결한다', async () => {
    const getSession = vi.spyOn(auth.api, 'getSession');
    vi.mocked(connectDB).mockRejectedValueOnce(new Error('연결 실패'));

    await expect(getAdminSession(new Headers())).rejects.toThrow('연결 실패');
    expect(getSession).not.toHaveBeenCalled();

    expect(await getAdminSession(new Headers())).toBeNull();
    expect(connectDB).toHaveBeenCalledTimes(2);
  });

  // 요청 제한이 DB를 가장 먼저 쓰므로, 그 기록이 없으면 연결 전에 DB를 쓰지 않은 것이다
  it.each([
    ['GET', 'get-session'],
    ['POST', 'sign-out'],
  ] as const)('핸들러 %s: 연결한 뒤에 DB를 쓴다', async (method, path) => {
    vi.mocked(connectDB).mockRejectedValueOnce(new Error('연결 실패'));

    await expect(callHandler(method, path)).rejects.toThrow('연결 실패');
    expect(db.admin_rate_limit).toHaveLength(0);

    await callHandler(method, path);
    expect(connectDB).toHaveBeenCalledTimes(2);
    expect(db.admin_rate_limit).toHaveLength(1);
  });

  it('막아 둔 admin 플러그인 경로는 DB에 연결하지 않고 403', async () => {
    expect((await callHandler('POST', 'admin/set-role')).status).toBe(403);
    expect(connectDB).not.toHaveBeenCalled();
  });
});
