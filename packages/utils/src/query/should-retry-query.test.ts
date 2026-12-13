import { describe, expect, it } from 'vitest';

import { shouldRetryQuery } from './should-retry-query';

const errorWithStatus = (status: number) => ({ status, code: 'X', message: 'x' });

describe('shouldRetryQuery (FE 가이드 3.2.1)', () => {
  it.each([400, 401, 403, 404, 409, 410, 429])('%i는 재시도하지 않는다', (status) => {
    expect(shouldRetryQuery(0, errorWithStatus(status))).toBe(false);
  });

  it.each([0, 500, 502])('%i(NETWORK_ERROR·5xx)는 1번만 재시도한다', (status) => {
    expect(shouldRetryQuery(0, errorWithStatus(status))).toBe(true);
    expect(shouldRetryQuery(1, errorWithStatus(status))).toBe(false);
  });

  it('status가 없거나 숫자가 아니면 재시도하지 않는다', () => {
    expect(shouldRetryQuery(0, new Error('parse failed'))).toBe(false);
    expect(shouldRetryQuery(0, { status: '500' })).toBe(false);
    expect(shouldRetryQuery(0, null)).toBe(false);
    expect(shouldRetryQuery(0, 'error')).toBe(false);
  });
});
