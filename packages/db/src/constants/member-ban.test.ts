import { describe, expect, it } from 'vitest';

import { isBannedMember } from './member-ban';

const now = new Date('2026-12-14T00:00:00Z');

describe('isBannedMember', () => {
  it('BANNED만 true, status가 없으면 ACTIVE로 본다', () => {
    expect(isBannedMember({ status: 'BANNED' }, now)).toBe(true);
    expect(isBannedMember({ status: 'ACTIVE' }, now)).toBe(false);
    expect(isBannedMember({}, now)).toBe(false);
    expect(isBannedMember({ status: null }, now)).toBe(false);
  });

  it('expiresAt이 지나면 ACTIVE로 본다(정각 포함)', () => {
    const ban = (expiresAt: Date | null) => ({ status: 'BANNED', ban: { expiresAt } });
    expect(isBannedMember(ban(null), now)).toBe(true);
    expect(isBannedMember(ban(new Date('2026-12-14T00:00:00.001Z')), now)).toBe(true);
    expect(isBannedMember(ban(now), now)).toBe(false);
    expect(isBannedMember(ban(new Date('2026-12-13T00:00:00Z')), now)).toBe(false);
  });
});
