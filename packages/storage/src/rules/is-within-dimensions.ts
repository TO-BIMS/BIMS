// SPEC: 12 "FHD(1920×1080) 이하"를 가로 1920 이하, 세로 1080 이하로 그대로 적용했다(세로 이미지 회전 고려 없음).
/** 해상도가 상한 이하인지 (순수 함수) */
export const isWithinDimensions = (
  size: { width: number; height: number },
  max: { width: number; height: number },
): boolean => size.width <= max.width && size.height <= max.height;
