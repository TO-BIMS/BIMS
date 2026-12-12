/**
 * 해상도가 상한 이하인지 (순수 함수).
 * 12번 FHD 기준: 긴 변은 상한의 긴 변 이하, 짧은 변은 상한의 짧은 변 이하(가로형·세로형 모두 허용).
 */
export const isWithinDimensions = (
  size: { width: number; height: number },
  max: { width: number; height: number },
): boolean =>
  Math.max(size.width, size.height) <= Math.max(max.width, max.height) &&
  Math.min(size.width, size.height) <= Math.min(max.width, max.height);
