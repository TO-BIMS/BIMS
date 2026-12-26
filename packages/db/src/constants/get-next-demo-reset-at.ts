/** 다음 데모 초기화 시각 (17번): 매일 04:00 KST = 19:00 UTC. admin vercel.json의 cron과 같아야 한다 */
export const getNextDemoResetAt = (now: Date): Date => {
  const next = new Date(now);
  next.setUTCHours(19, 0, 0, 0);
  if (next <= now) next.setUTCDate(next.getUTCDate() + 1);
  return next;
};
