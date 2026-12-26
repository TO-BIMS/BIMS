/** 남은 초를 분으로 바꾼다. 1분이 안 남아도 "약 1분"으로 보이게 올림한다 */
export const getRemainingMinutes = (seconds: number): number => Math.ceil(seconds / 60);
