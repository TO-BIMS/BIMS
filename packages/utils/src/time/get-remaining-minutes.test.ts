import { describe, expect, it } from 'vitest';

import { getRemainingMinutes } from './get-remaining-minutes';

describe('getRemainingMinutes', () => {
  it.each([
    [600, 10],
    [61, 2],
    [60, 1],
    [1, 1],
  ])('%i초는 %i분으로 올림한다', (seconds, minutes) => {
    expect(getRemainingMinutes(seconds)).toBe(minutes);
  });
});
