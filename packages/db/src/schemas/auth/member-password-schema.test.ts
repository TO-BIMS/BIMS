import { describe, expect, it } from 'vitest';

import { memberPasswordSchema } from './member-password-schema';

describe('memberPasswordSchema', () => {
  it.each(['abcdefg1', 'Password123', 'a1b2c3d4'])('%s는 통과한다', (value) => {
    expect(memberPasswordSchema.safeParse(value).success).toBe(true);
  });

  it.each(['abcdefgh', '12345678', 'abc1', ''])('%s는 거부한다', (value) => {
    expect(memberPasswordSchema.safeParse(value).success).toBe(false);
  });
});
