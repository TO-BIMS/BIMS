import { describe, expect, it } from 'vitest';

import { isWithinRatio } from './is-within-ratio';

// 12번 강사 이미지 비율(INSTRUCTOR_IMAGE_RATIOS)과 같은 값. @repo/utils는 다른 패키지를 import하지 않는다.
const WIDE = { width: 16, height: 9 };
const TALL = { width: 3, height: 4 };

describe('isWithinRatio (오차 1%)', () => {
  it('비율이 맞으면 통과, 다른 비율은 거부', () => {
    expect(isWithinRatio({ width: 1920, height: 1080 }, WIDE, 1)).toBe(true);
    expect(isWithinRatio({ width: 810, height: 1080 }, TALL, 1)).toBe(true);
    expect(isWithinRatio({ width: 810, height: 1080 }, WIDE, 1)).toBe(false);
    expect(isWithinRatio({ width: 1920, height: 1080 }, TALL, 1)).toBe(false);
    // 가로·세로를 뒤집은 비율도 다른 비율이다
    expect(isWithinRatio({ width: 1080, height: 1920 }, WIDE, 1)).toBe(false);
  });

  it('경계: 정확히 1%까지 통과, 1px 더 벗어나면 거부', () => {
    expect(isWithinRatio({ width: 1616, height: 900 }, WIDE, 1)).toBe(true);
    expect(isWithinRatio({ width: 1617, height: 900 }, WIDE, 1)).toBe(false);
    expect(isWithinRatio({ width: 1584, height: 900 }, WIDE, 1)).toBe(true);
    expect(isWithinRatio({ width: 1583, height: 900 }, WIDE, 1)).toBe(false);
    expect(isWithinRatio({ width: 606, height: 800 }, TALL, 1)).toBe(true);
    expect(isWithinRatio({ width: 607, height: 800 }, TALL, 1)).toBe(false);
  });
});
