import mongoose from 'mongoose';
import { describe, expect, it } from 'vitest';

import { buildMemberBadges } from './get-member-badges';

const id = () => new mongoose.Types.ObjectId();
const now = new Date('2026-12-14T00:00:00Z');
const fe16 = { _id: id(), name: 'FE 16기', startDate: new Date('2026-06-01T00:00:00Z') };
const be3 = { _id: id(), name: 'BE 3기', startDate: new Date('2026-01-01T00:00:00Z') };
const cohorts = [fe16, be3];

const badgesOf = (user: Parameters<typeof buildMemberBadges>[0][number], linked = true) => {
  const students = linked
    ? [
        { userId: user._id, cohortId: fe16._id },
        { userId: user._id, cohortId: be3._id },
      ]
    : [];
  return buildMemberBadges([user], students, cohorts, now).get(String(user._id));
};

describe('getMemberBadges (10번 "기수 뱃지")', () => {
  it('연동 수강생은 기수 이름을 시작일 오름차순으로', () => {
    expect(badgesOf({ _id: id(), status: 'ACTIVE' })).toEqual(['BE 3기', 'FE 16기']);
  });

  it('연동된 수강생이 없는 회원은 []', () => {
    expect(badgesOf({ _id: id(), status: 'ACTIVE' }, false)).toEqual([]);
  });

  it('밴 중인 회원은 []', () => {
    const ban = { reason: 'x', bannedBy: id(), bannedAt: now, expiresAt: null };
    expect(badgesOf({ _id: id(), status: 'BANNED', ban })).toEqual([]);
  });

  it('밴이 끝나면 뱃지가 다시 보인다', () => {
    const ban = { reason: 'x', bannedBy: id(), bannedAt: now, expiresAt: new Date('2026-12-13') };
    expect(badgesOf({ _id: id(), status: 'BANNED', ban })).toEqual(['BE 3기', 'FE 16기']);
  });

  it('탈퇴한 회원은 []', () => {
    expect(badgesOf({ _id: id(), status: 'ACTIVE', withdrawnAt: now })).toEqual([]);
  });

  it('DROP된 기수 뱃지는 표시되지 않는다(조회가 DROPPED를 뺀 수강생만 넘긴다)', () => {
    const user = { _id: id(), status: 'ACTIVE' as const };
    const students = [{ userId: user._id, cohortId: fe16._id }];
    expect(buildMemberBadges([user], students, cohorts, now).get(String(user._id))).toEqual([
      'FE 16기',
    ]);
  });
});
