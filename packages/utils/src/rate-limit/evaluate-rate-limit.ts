export type RateLimitRule = { windowMs: number; max: number };

export type RateLimitDecision = { limited: false } | { limited: true; retryAfterSec: number };

/**
 * 고정 창 횟수 제한 판정 (순수 함수, 시간은 주입).
 * count는 이번 요청까지 센 값. max를 넘으면 창이 끝날 때까지 남은 초(올림, 최소 1)를 돌려준다.
 */
export const evaluateRateLimit = (
  record: { count: number; windowStart: Date },
  rule: RateLimitRule,
  now: Date,
): RateLimitDecision => {
  if (record.count <= rule.max) {
    return { limited: false };
  }
  const remainingMs = record.windowStart.getTime() + rule.windowMs - now.getTime();
  return { limited: true, retryAfterSec: Math.max(1, Math.ceil(remainingMs / 1000)) };
};
