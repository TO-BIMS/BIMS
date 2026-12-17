/** 이 시각보다 늦게 시작한 창만 아직 유효하다 (순수 함수) */
export const getRateLimitWindowStart = (windowMs: number, now: Date): Date =>
  new Date(now.getTime() - windowMs);
