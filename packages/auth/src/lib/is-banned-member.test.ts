import { describe, expect, it } from 'vitest';

import { isBannedMember } from './is-banned-member';

describe('isBannedMember', () => {
  it('BANNED만 true', () => {
    expect(isBannedMember({ status: 'BANNED' })).toBe(true);
    expect(isBannedMember({ status: 'ACTIVE' })).toBe(false);
  });

  it('status가 없으면 ACTIVE로 본다', () => {
    expect(isBannedMember({})).toBe(false);
    expect(isBannedMember({ status: null })).toBe(false);
  });
});
