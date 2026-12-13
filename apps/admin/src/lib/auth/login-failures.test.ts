// @vitest-environment node
import { AdminLoginFailure } from '@repo/db';
import { APIError } from 'better-auth/api';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { blockedMessage, checkLoginBlocked, recordLoginResult } from './login-failures';

vi.mock('server-only', () => ({}));
vi.mock('@repo/db', () => ({
  connectDB: vi.fn(),
  AdminLoginFailure: {
    findOne: vi.fn(),
    findOneAndUpdate: vi.fn(),
    updateOne: vi.fn(),
    deleteOne: vi.fn(),
  },
}));

const model = vi.mocked(AdminLoginFailure);
const headers = new Headers({ 'x-forwarded-for': '198.51.100.7' });
const now = new Date('2026-12-13T00:00:00Z');
const wrongPassword = APIError.from('UNAUTHORIZED', {
  code: 'INVALID_EMAIL_OR_PASSWORD',
  message: 'Invalid email or password',
});

beforeEach(() => vi.clearAllMocks());

describe('blockedMessage', () => {
  it('남은 시간을 분 단위로 올림한다', () => {
    expect(blockedMessage(15 * 60000)).toContain('15분 후');
    expect(blockedMessage(14 * 60000 + 1000)).toContain('15분 후');
    expect(blockedMessage(30000)).toContain('1분 후');
  });
});

describe('checkLoginBlocked', () => {
  const findOneReturns = (doc: unknown) =>
    model.findOne.mockReturnValue({ lean: () => Promise.resolve(doc) } as never);

  it('차단 중이면 429 RATE_LIMITED + retryAfterSec', async () => {
    findOneReturns({ blockedUntil: new Date(now.getTime() + 90_000) });
    const error = await checkLoginBlocked(headers, now).catch((e: APIError) => e);
    expect(error).toBeInstanceOf(APIError);
    expect((error as APIError).statusCode).toBe(429);
    expect((error as APIError).body).toMatchObject({
      code: 'RATE_LIMITED',
      message: '로그인 시도가 너무 많습니다. 2분 후 다시 시도해 주세요.',
      retryAfterSec: 90,
    });
    expect(model.findOne).toHaveBeenCalledWith({ ip: '198.51.100.7' });
  });

  it('기록이 없거나 차단 시각이 지났으면 통과', async () => {
    findOneReturns(null);
    await expect(checkLoginBlocked(headers, now)).resolves.toBeUndefined();
    findOneReturns({ blockedUntil: new Date(now.getTime() - 1) });
    await expect(checkLoginBlocked(headers, now)).resolves.toBeUndefined();
  });
});

describe('recordLoginResult', () => {
  it('틀린 비밀번호는 횟수 +1, 3번째면 15분 차단하고 count 0', async () => {
    model.findOneAndUpdate.mockResolvedValue({ count: 3 } as never);
    await recordLoginResult(headers, wrongPassword, now);
    expect(model.updateOne).toHaveBeenCalledWith(
      { ip: '198.51.100.7' },
      { $set: { blockedUntil: new Date(now.getTime() + 15 * 60000), count: 0 } },
    );
  });

  it('2번째 실패는 차단하지 않는다', async () => {
    model.findOneAndUpdate.mockResolvedValue({ count: 2 } as never);
    await recordLoginResult(headers, wrongPassword, now);
    expect(model.findOneAndUpdate).toHaveBeenCalled();
    expect(model.updateOne).not.toHaveBeenCalled();
  });

  it('형식 오류·비활성 계정 응답은 세지 않는다', async () => {
    await recordLoginResult(
      headers,
      APIError.from('BAD_REQUEST', { code: 'VALIDATION_ERROR', message: 'x' }),
      now,
    );
    await recordLoginResult(
      headers,
      APIError.from('FORBIDDEN', { code: 'BANNED_USER', message: 'x' }),
      now,
    );
    expect(model.findOneAndUpdate).not.toHaveBeenCalled();
    expect(model.deleteOne).not.toHaveBeenCalled();
  });

  it('성공하면 기록을 지운다', async () => {
    await recordLoginResult(headers, { token: 't' }, now);
    expect(model.deleteOne).toHaveBeenCalledWith({ ip: '198.51.100.7' });
  });
});
