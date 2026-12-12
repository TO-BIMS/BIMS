import { describe, expect, it } from 'vitest';

import { isWithinDimensions } from './is-within-dimensions';

// 12번 FHD 상한(ADMIN_IMAGE_MAX_DIMENSIONS)과 같은 값. @repo/utils는 다른 패키지를 import하지 않는다.
const FHD = { width: 1920, height: 1080 };

describe('isWithinDimensions (FHD)', () => {
  const fits = (width: number, height: number) => isWithinDimensions({ width, height }, FHD);

  it('가로형 1920×1080 통과, 한 변이라도 넘으면 실패', () => {
    expect(fits(1920, 1080)).toBe(true);
    expect(fits(1921, 1080)).toBe(false);
    expect(fits(1920, 1081)).toBe(false);
  });

  it('세로형 1080×1920 통과, 1081×1921 거부', () => {
    expect(fits(1080, 1920)).toBe(true);
    expect(fits(1081, 1921)).toBe(false);
    expect(fits(1081, 1920)).toBe(false);
    expect(fits(1080, 1921)).toBe(false);
  });

  it('상한을 세로형으로 줘도 같은 결과', () => {
    expect(isWithinDimensions({ width: 1920, height: 1080 }, { width: 1080, height: 1920 })).toBe(
      true,
    );
  });
});
