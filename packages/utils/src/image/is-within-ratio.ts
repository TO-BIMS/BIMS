/**
 * 가로:세로 비율이 기준과 맞는지 (순수 함수). 오차가 정확히 tolerancePercent%여도 통과한다.
 * 나눗셈의 소수 오차로 경계가 흔들리지 않게 곱셈으로 비교한다.
 */
export const isWithinRatio = (
  size: { width: number; height: number },
  ratio: { width: number; height: number },
  tolerancePercent: number,
): boolean => {
  const actual = size.width * ratio.height;
  const expected = size.height * ratio.width;
  return Math.abs(actual - expected) * 100 <= expected * tolerancePercent;
};
