import mongoose from 'mongoose';
import { describe, expect, it, vi } from 'vitest';

import { Cohort } from '../../models/cohorts';
import { Course } from '../../models/courses';
import { Student } from '../../models/students';
import { buildMemberBadges, getMemberBadges } from './get-member-badges';

vi.mock('../../models/cohorts', () => ({ Cohort: { find: vi.fn() } }));
vi.mock('../../models/courses', () => ({ Course: { find: vi.fn() } }));
vi.mock('../../models/students', () => ({ Student: { find: vi.fn() } }));

const id = () => new mongoose.Types.ObjectId();
const now = new Date('2026-12-14T00:00:00Z');
const fe16 = { _id: id(), startDate: new Date('2026-06-01T00:00:00Z') };
const be3 = { _id: id(), startDate: new Date('2026-01-01T00:00:00Z') };
const cohorts = [fe16, be3];
const cohortBadges = new Map([
  [String(fe16._id), 'FE 16'],
  [String(be3._id), 'BE 3'],
]);

const badgesOf = (user: Parameters<typeof buildMemberBadges>[0][number], linked = true) => {
  const students = linked
    ? [
        { userId: user._id, cohortId: fe16._id },
        { userId: user._id, cohortId: be3._id },
      ]
    : [];
  return buildMemberBadges([user], students, cohorts, cohortBadges, now).get(String(user._id));
};

const found = (docs: unknown[]) => ({ lean: async () => docs }) as never;

describe('getMemberBadges (10번 "기수 뱃지")', () => {
  it('기수 이름이 "FE 16기 (정규)"여도 뱃지는 "FE 16"이고, 하차한 수강생은 조회하지 않는다', async () => {
    const user = { _id: id(), status: 'ACTIVE' as const };
    const courseId = id();
    vi.mocked(Student.find).mockReturnValue(found([{ userId: user._id, cohortId: fe16._id }]));
    vi.mocked(Cohort.find).mockReturnValue(
      found([{ ...fe16, courseId, number: 16, name: 'FE 16기 (정규)' }]),
    );
    vi.mocked(Course.find).mockReturnValue(found([{ _id: courseId, code: 'FE' }]));

    expect((await getMemberBadges([user], now)).get(String(user._id))).toEqual(['FE 16']);
    expect(Student.find).toHaveBeenCalledWith(
      { userId: { $in: [user._id] }, status: { $ne: 'DROPPED' } },
      expect.anything(),
    );
  });

  it('연동 수강생은 기수 뱃지를 시작일 오름차순으로', () => {
    expect(badgesOf({ _id: id(), status: 'ACTIVE' })).toEqual(['BE 3', 'FE 16']);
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
    expect(badgesOf({ _id: id(), status: 'BANNED', ban })).toEqual(['BE 3', 'FE 16']);
  });

  it('탈퇴한 회원은 []', () => {
    expect(badgesOf({ _id: id(), status: 'ACTIVE', withdrawnAt: now })).toEqual([]);
  });

  it('DROP된 기수 뱃지는 표시되지 않는다(조회가 DROPPED를 뺀 수강생만 넘긴다)', () => {
    const user = { _id: id(), status: 'ACTIVE' as const };
    const students = [{ userId: user._id, cohortId: fe16._id }];
    expect(
      buildMemberBadges([user], students, cohorts, cohortBadges, now).get(String(user._id)),
    ).toEqual(['FE 16']);
  });
});
