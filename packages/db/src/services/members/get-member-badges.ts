import type { Types } from 'mongoose';

import { isBannedMember } from '../../constants';
import { Cohort } from '../../models/cohorts';
import { Student } from '../../models/students';
import { getCohortBadges } from '../cms/get-cohort-badges';
import type { MemberUserDoc } from './member-user';

type BadgeUser = Pick<MemberUserDoc, '_id' | 'status' | 'ban' | 'withdrawnAt'>;
type BadgeStudent = { userId: Types.ObjectId | null; cohortId: Types.ObjectId };
type BadgeCohort = { _id: Types.ObjectId; startDate: Date };

/** 뱃지를 받을 수 있는 회원인지: 탈퇴·밴 중이면 받지 않는다 (10번 "기수 뱃지") */
const canHaveBadges = (user: BadgeUser, now: Date) =>
  !user.withdrawnAt && !isBannedMember(user, now);

/**
 * 뱃지 계산의 순수 부분 (테스트 대상). students는 이미 DROPPED를 뺀 연동 수강생이다.
 * 결과는 userId 문자열 → cohortBadges의 문구(시작일 오름차순). 받을 수 없는 회원은 [].
 */
export const buildMemberBadges = (
  users: readonly BadgeUser[],
  students: readonly BadgeStudent[],
  cohorts: readonly BadgeCohort[],
  cohortBadges: Map<string, string>,
  now: Date,
): Map<string, string[]> => {
  const cohortById = new Map(cohorts.map((cohort) => [String(cohort._id), cohort]));
  const badges = new Map<string, string[]>();
  for (const user of users) {
    const userId = String(user._id);
    if (!canHaveBadges(user, now)) {
      badges.set(userId, []);
      continue;
    }
    const linked = students
      .filter((student) => String(student.userId) === userId)
      .map((student) => cohortById.get(String(student.cohortId)))
      .filter((cohort): cohort is BadgeCohort => cohort !== undefined)
      .sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
    badges.set(
      userId,
      linked
        .map((cohort) => cohortBadges.get(String(cohort._id)))
        .filter((badge) => badge !== undefined),
    );
  }
  return badges;
};

/**
 * 기수 뱃지 (10번 "기수 뱃지"). 글·댓글 작성자, /api/me, 관리자 화면이 모두 이 함수를 쓴다.
 * 목록은 작성자 user 문서를 모아 한 번에 넘긴다(수강생·기수 조회 각 1번, N+1 없음).
 */
export const getMemberBadges = async (
  users: readonly BadgeUser[],
  now: Date = new Date(),
): Promise<Map<string, string[]>> => {
  const eligibleIds = users.filter((user) => canHaveBadges(user, now)).map((user) => user._id);
  if (eligibleIds.length === 0) {
    return buildMemberBadges(users, [], [], new Map(), now);
  }
  const students = await Student.find(
    { userId: { $in: eligibleIds }, status: { $ne: 'DROPPED' } },
    { userId: 1, cohortId: 1 },
  ).lean<BadgeStudent[]>();
  const cohortIds = students.map((student) => student.cohortId);
  // SPEC: 10 PM 결정(2026-12-26) 기수 이름은 관리자가 직접 쓰는 값이라 뱃지에 쓰지 않는다
  const [cohorts, cohortBadges] = await Promise.all([
    Cohort.find({ _id: { $in: cohortIds } }, { startDate: 1 }).lean<BadgeCohort[]>(),
    getCohortBadges(cohortIds),
  ]);
  return buildMemberBadges(users, students, cohorts, cohortBadges, now);
};
