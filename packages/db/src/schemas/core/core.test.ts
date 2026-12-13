import { describe, expect, expectTypeOf, it } from 'vitest';
import { z } from 'zod';

import { dataResponse } from './data-response';
import { errorResponseSchema, type ErrorResponse } from './error-response-schema';
import { pageResponse } from './page-response';

const itemSchema = z.object({ _id: z.string(), title: z.string() });

describe('dataResponse', () => {
  const schema = dataResponse(itemSchema);

  it('{ data } 모양을 통과시킨다', () => {
    expect(schema.safeParse({ data: { _id: 'a', title: '제목' } }).success).toBe(true);
  });

  it('data가 없거나 안쪽 모양이 다르면 거부한다', () => {
    expect(schema.safeParse({ _id: 'a', title: '제목' }).success).toBe(false);
    expect(schema.safeParse({ data: { _id: 1, title: '제목' } }).success).toBe(false);
  });

  it('z.infer로 data 타입을 뽑는다', () => {
    expectTypeOf<z.infer<typeof schema>>().toEqualTypeOf<{
      data: { _id: string; title: string };
    }>();
  });
});

describe('pageResponse', () => {
  const schema = pageResponse(itemSchema);
  const page = { page: 1, limit: 10, total: 1, totalPages: 1 };

  it('{ data[], page } 모양을 통과시킨다', () => {
    expect(schema.safeParse({ data: [{ _id: 'a', title: '제목' }], page }).success).toBe(true);
    expect(schema.safeParse({ data: [], page: { ...page, total: 0, totalPages: 0 } }).success).toBe(
      true,
    );
  });

  it('page가 없거나 값이 정수가 아니면 거부한다', () => {
    expect(schema.safeParse({ data: [] }).success).toBe(false);
    expect(schema.safeParse({ data: [], page: { ...page, limit: 1.5 } }).success).toBe(false);
    expect(schema.safeParse({ data: [], page: { ...page, page: 0 } }).success).toBe(false);
  });
});

describe('errorResponseSchema', () => {
  it('code·message와 선택 필드(fields, retryAfterSec)를 통과시킨다', () => {
    const value: ErrorResponse = {
      error: {
        code: 'VALIDATION_ERROR',
        message: '입력값을 확인해 주세요.',
        fields: { name: '필수' },
      },
    };
    expect(errorResponseSchema.safeParse(value).success).toBe(true);
    expect(
      errorResponseSchema.safeParse({
        error: { code: 'RATE_LIMITED', message: '잠시 후 다시 시도해 주세요.', retryAfterSec: 30 },
      }).success,
    ).toBe(true);
  });

  it('message가 없거나 code가 대문자 스네이크가 아니면 거부한다', () => {
    expect(errorResponseSchema.safeParse({ error: { code: 'NOT_FOUND' } }).success).toBe(false);
    expect(
      errorResponseSchema.safeParse({ error: { code: 'notFound', message: '없음' } }).success,
    ).toBe(false);
  });
});
