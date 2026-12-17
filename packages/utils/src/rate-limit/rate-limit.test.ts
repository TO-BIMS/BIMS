import { describe, expect, it } from 'vitest';

import { evaluateRateLimit } from './evaluate-rate-limit';
import { getRateLimitWindowStart } from './get-rate-limit-window-start';

const PUBLIC_FORM_RATE_LIMIT = { windowMs: 600_000, max: 5 };

const windowStart = new Date('2026-12-12T01:00:00.000Z');
const at = (ms: number) => new Date(windowStart.getTime() + ms);

describe('evaluateRateLimit (IP당 10분 5회)', () => {
  it('5회까지는 통과', () => {
    for (let count = 1; count <= 5; count += 1) {
      expect(evaluateRateLimit({ count, windowStart }, PUBLIC_FORM_RATE_LIMIT, at(1000))).toEqual({
        limited: false,
      });
    }
  });

  it('6회째는 제한, 창 끝까지 남은 초', () => {
    expect(
      evaluateRateLimit({ count: 6, windowStart }, PUBLIC_FORM_RATE_LIMIT, at(60_000)),
    ).toEqual({ limited: true, retryAfterSec: 540 });
  });

  it('남은 초는 올림하고 최소 1', () => {
    const rule = PUBLIC_FORM_RATE_LIMIT;
    expect(evaluateRateLimit({ count: 6, windowStart }, rule, at(599_500))).toEqual({
      limited: true,
      retryAfterSec: 1,
    });
    expect(evaluateRateLimit({ count: 6, windowStart }, rule, at(600_000))).toEqual({
      limited: true,
      retryAfterSec: 1,
    });
    expect(evaluateRateLimit({ count: 6, windowStart }, rule, at(1)).limited).toBe(true);
  });
});

describe('getRateLimitWindowStart', () => {
  it('지금에서 창 길이만큼 뺀 시각', () => {
    expect(getRateLimitWindowStart(600_000, at(600_000))).toEqual(windowStart);
  });
});
