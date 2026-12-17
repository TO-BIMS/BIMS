/** now에서 시작~종료 구간까지의 거리(ms). 구간 안이면 0. 하루 여러 수업 중 가까운 것을 고를 때 쓴다 (08번) */
export const getDistanceFromPeriod = (period: { startAt: Date; endAt: Date }, now: Date) =>
  Math.max(period.startAt.getTime() - now.getTime(), now.getTime() - period.endAt.getTime(), 0);
