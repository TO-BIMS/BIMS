import { errorResponseSchema } from '@repo/db/schemas';
import { zodErrorToFields } from '@repo/utils';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { toErrorBody } from '../response/respond-error';
import { ApiError, isApiError } from './api-error';
import { apiErrors, COMMON_ERROR_MESSAGES } from './api-errors';

describe('apiErrors (00번 공통 에러 코드 8개)', () => {
  it.each([
    [apiErrors.unauthenticated(), 401, 'UNAUTHENTICATED'],
    [apiErrors.forbidden(), 403, 'FORBIDDEN'],
    [apiErrors.banned(), 403, 'BANNED'],
    [apiErrors.demoAccountLocked(), 403, 'DEMO_ACCOUNT_LOCKED'],
    [apiErrors.notFound(), 404, 'NOT_FOUND'],
    [apiErrors.validation(), 400, 'VALIDATION_ERROR'],
    [apiErrors.rateLimited(60), 429, 'RATE_LIMITED'],
    [apiErrors.internal(), 500, 'INTERNAL'],
  ] as const)('%s → %i %s', (error, status, code) => {
    expect(isApiError(error)).toBe(true);
    expect(error.status).toBe(status);
    expect(error.code).toBe(code);
    expect(error.message).toBe(COMMON_ERROR_MESSAGES[code]);
    expect(errorResponseSchema.safeParse(toErrorBody(error)).success).toBe(true);
  });

  it('notFound는 기능 명세 문구를 받을 수 있다', () => {
    expect(apiErrors.notFound('삭제되었거나 존재하지 않는 글입니다.').message).toBe(
      '삭제되었거나 존재하지 않는 글입니다.',
    );
  });

  it('기능별 코드는 ApiError로 직접 만든다', () => {
    const error = new ApiError(409, 'CONFLICT', '이미 신청한 기수입니다.');
    expect(toErrorBody(error)).toEqual({
      error: { code: 'CONFLICT', message: '이미 신청한 기수입니다.' },
    });
  });

  it('rateLimited는 retryAfterSec, validation은 fields를 담는다', () => {
    expect(toErrorBody(apiErrors.rateLimited(30)).error.retryAfterSec).toBe(30);
    expect(toErrorBody(apiErrors.validation({ title: '필수' })).error.fields).toEqual({
      title: '필수',
    });
    // 빈 fields는 내보내지 않는다
    expect(toErrorBody(apiErrors.validation({})).error).not.toHaveProperty('fields');
  });

  it('isApiError는 일반 Error를 거른다', () => {
    expect(isApiError(new Error('x'))).toBe(false);
  });
});

describe('zodErrorToFields', () => {
  const schema = z.object({
    title: z.string().min(2, '제목은 2자 이상'),
    tags: z.array(z.string().min(1, '태그 필수')),
  });

  it('최상위 필드마다 첫 메시지 하나', () => {
    const result = schema.safeParse({ title: 'a', tags: ['', ''] });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(zodErrorToFields(result.error.issues)).toEqual({
        title: '제목은 2자 이상',
        tags: '태그 필수',
      });
    }
  });

  it('경로가 없는 오류는 fields에 넣지 않는다', () => {
    const result = z.string().safeParse(1);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(zodErrorToFields(result.error.issues)).toEqual({});
    }
  });
});
