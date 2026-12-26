// @vitest-environment node
import { JobLock } from '@repo/db';
import { deleteAllMembers, fillDatabase } from '@repo/db/seed';
import * as Sentry from '@sentry/nextjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GET } from '@/app/api/cron/demo-reset/route';
import { deleteVisitorFiles, uploadSeedFiles } from '@/lib/storage';

vi.mock('server-only', () => ({}));
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn() }));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  getMongoDb: vi.fn(),
  JobLock: { createIndexes: vi.fn(), updateOne: vi.fn(), deleteOne: vi.fn() },
}));
vi.mock('@repo/db/seed', async (importOriginal) => ({
  // 환경 변수 확인은 진짜 함수를 쓴다
  ...(await importOriginal<typeof import('@repo/db/seed')>()),
  buildSeed: vi.fn(() => ({})),
  seedFiles: vi.fn(() => []),
  deleteAllMembers: vi.fn(),
  fillDatabase: vi.fn(),
}));
vi.mock('@/lib/storage', () => ({ deleteVisitorFiles: vi.fn(), uploadSeedFiles: vi.fn() }));

const SECRET = 'test-cron-secret';
const NOW = new Date('2026-12-18T19:00:00.000Z');

const call = async (authorization?: string) => {
  const response = await GET(
    new Request('http://localhost/api/cron/demo-reset', {
      headers: authorization ? { authorization } : {},
    }),
    { params: Promise.resolve({}) },
  );
  return { status: response.status, body: await response.json() };
};

const expectNothingChanged = () => {
  for (const fn of [JobLock.updateOne, deleteAllMembers, fillDatabase, deleteVisitorFiles]) {
    expect(fn).not.toHaveBeenCalled();
  }
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.useFakeTimers({ now: NOW });
  vi.stubEnv('CRON_SECRET', SECRET);
  vi.stubEnv('VERCEL_ENV', 'production');
  vi.stubEnv('SEED_SUPER_ADMIN_PASSWORD', 'Fake-super-1');
  vi.stubEnv('SEED_ADMIN_PASSWORD', 'Fake-admin-1');
  vi.mocked(deleteVisitorFiles).mockResolvedValue(0);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe('GET /api/cron/demo-reset: 거부', () => {
  it('CRON_SECRET이 등록되지 않았으면 어떤 값이 와도 401', async () => {
    vi.stubEnv('CRON_SECRET', '');
    for (const header of [undefined, 'Bearer ', 'Bearer undefined']) {
      expect(await call(header)).toMatchObject({
        status: 401,
        body: { error: { code: 'UNAUTHENTICATED' } },
      });
    }
    expectNothingChanged();
  });

  it('헤더가 없거나 값이 다르면 401', async () => {
    for (const header of [undefined, 'Bearer wrong', SECRET]) {
      expect((await call(header)).status).toBe(401);
    }
    expectNothingChanged();
  });

  it('운영 환경이 아니면 403', async () => {
    for (const env of ['', 'preview', 'development']) {
      vi.stubEnv('VERCEL_ENV', env);
      expect(await call(`Bearer ${SECRET}`)).toMatchObject({
        status: 403,
        body: { error: { code: 'FORBIDDEN' } },
      });
    }
    expectNothingChanged();
  });

  it('이미 실행 중이면 409이고, 데이터와 남의 잠금을 건드리지 않는다', async () => {
    vi.mocked(JobLock.updateOne).mockRejectedValue({ code: 11000 });
    expect(await call(`Bearer ${SECRET}`)).toMatchObject({
      status: 409,
      body: { error: { code: 'CONFLICT', message: '초기화가 이미 실행 중입니다.' } },
    });
    expect(deleteAllMembers).not.toHaveBeenCalled();
    expect(JobLock.deleteOne).not.toHaveBeenCalled();
    expect(Sentry.captureException).not.toHaveBeenCalled();
  });
});

describe('GET /api/cron/demo-reset: 실행', () => {
  const expiresAt = new Date(NOW.getTime() + 6 * 60 * 1000);

  it('만료된 잠금만 가져가고 회원 삭제 → DB → R2 삭제 → 업로드 순서로 실행한 뒤 푼다', async () => {
    expect(await call(`Bearer ${SECRET}`)).toEqual({ status: 200, body: { ok: true } });
    expect(JobLock.updateOne).toHaveBeenCalledWith(
      { name: 'demo-reset', expiresAt: { $lte: NOW } },
      { $set: { expiresAt } },
      { upsert: true },
    );
    const order = [deleteAllMembers, fillDatabase, deleteVisitorFiles, uploadSeedFiles].map(
      (fn) => vi.mocked(fn).mock.invocationCallOrder[0]!,
    );
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(JobLock.deleteOne).toHaveBeenCalledWith({ name: 'demo-reset', expiresAt });
  });

  it.each(['SEED_SUPER_ADMIN_PASSWORD', 'SEED_ADMIN_PASSWORD'])(
    '%s가 없거나 규칙에 맞지 않으면 500, Sentry에 남기고 아무것도 바꾸지 않는다',
    async (name) => {
      for (const value of [undefined, 'fake-weak']) {
        vi.stubEnv(name, value);
        expect(await call(`Bearer ${SECRET}`)).toMatchObject({
          status: 500,
          body: { error: { code: 'INTERNAL' } },
        });
      }
      expectNothingChanged();
      expect(uploadSeedFiles).not.toHaveBeenCalled();
      expect(Sentry.captureException).toHaveBeenCalledTimes(2);
    },
  );

  it('DB 채우기가 한 번 실패하면 회원 삭제부터 다시 해서 성공한다', async () => {
    vi.mocked(fillDatabase).mockRejectedValueOnce({ code: 11000 });
    expect((await call(`Bearer ${SECRET}`)).status).toBe(200);
    expect(deleteAllMembers).toHaveBeenCalledTimes(2);
    expect(fillDatabase).toHaveBeenCalledTimes(2);
  });

  it('두 번 실패하면 500, Sentry에 남기고 R2는 건드리지 않고 잠금을 푼다', async () => {
    vi.mocked(fillDatabase).mockRejectedValue(new Error('db'));
    expect(await call(`Bearer ${SECRET}`)).toMatchObject({
      status: 500,
      body: { error: { code: 'INTERNAL' } },
    });
    expect(fillDatabase).toHaveBeenCalledTimes(2);
    expect(deleteVisitorFiles).not.toHaveBeenCalled();
    expect(Sentry.captureException).toHaveBeenCalledOnce();
    expect(JobLock.deleteOne).toHaveBeenCalledOnce();
  });

  it('방문자 파일을 일부 지우지 못하면 예시 PDF는 올리고 500, 잠금을 푼다', async () => {
    vi.mocked(deleteVisitorFiles).mockResolvedValue(2);
    expect((await call(`Bearer ${SECRET}`)).status).toBe(500);
    expect(uploadSeedFiles).toHaveBeenCalledOnce();
    expect(Sentry.captureException).toHaveBeenCalledOnce();
    expect(JobLock.deleteOne).toHaveBeenCalledOnce();
  });
});
