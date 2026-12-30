import { connectDB } from '@repo/db';
import { memoryAdapter } from 'better-auth/adapters/memory';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { auth, memberAuthHandler } from './auth';
import { getMemberSession } from './session';

const db = vi.hoisted(() => ({}) as Record<string, unknown[]>);

vi.mock('server-only', () => ({}));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  getMongoClient: vi.fn(),
  getMongoDb: vi.fn(),
}));
vi.mock('@better-auth/mongo-adapter', () => ({ mongodbAdapter: () => memoryAdapter(db) }));

const callHandler = (method: 'GET' | 'POST', path: string) =>
  memberAuthHandler[method](
    new Request(`http://localhost/api/auth/${path}`, {
      method,
      headers: { 'x-forwarded-for': '203.0.113.7' },
    }),
  );

beforeEach(() => {
  vi.mocked(connectDB).mockReset();
  Object.assign(db, { user: [], account: [], session: [], verification: [], rateLimit: [] });
});

describe('회원 인증의 DB 연결', () => {
  it('세션 확인: 연결에 실패하면 조회하지 않고, 다음 요청에서 다시 연결한다', async () => {
    const headers = new Headers({ cookie: 'web.session_token=a' });
    const getSession = vi.spyOn(auth.api, 'getSession');
    vi.mocked(connectDB).mockRejectedValueOnce(new Error('연결 실패'));

    await expect(getMemberSession(headers)).rejects.toThrow('연결 실패');
    expect(getSession).not.toHaveBeenCalled();

    expect(await getMemberSession(headers)).toBeNull();
    expect(connectDB).toHaveBeenCalledTimes(2);
  });

  it('비회원 세션 확인은 DB에 연결하지 않는다', async () => {
    expect(await getMemberSession(new Headers({ cookie: '_ga=1' }))).toBeNull();
    expect(connectDB).not.toHaveBeenCalled();
  });

  // 요청 제한이 DB를 가장 먼저 쓰므로, 그 기록이 없으면 연결 전에 DB를 쓰지 않은 것이다
  it.each([
    ['GET', 'get-session'],
    ['POST', 'sign-out'],
  ] as const)('핸들러 %s: 연결한 뒤에 DB를 쓴다', async (method, path) => {
    vi.mocked(connectDB).mockRejectedValueOnce(new Error('연결 실패'));

    await expect(callHandler(method, path)).rejects.toThrow('연결 실패');
    expect(db.rateLimit).toHaveLength(0);

    await callHandler(method, path);
    expect(connectDB).toHaveBeenCalledTimes(2);
    expect(db.rateLimit).toHaveLength(1);
  });
});
