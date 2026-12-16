import type { Types } from 'mongoose';

import { Cohort } from '../../models/cohorts';
import { Course } from '../../models/courses';

type BadgeCohort = { _id: Types.ObjectId; courseId: Types.ObjectId; number: number };
type BadgeCourse = { _id: Types.ObjectId; code: string };

/**
 * 인터뷰 카드의 기수 뱃지 문구 '<과정 code> <기수 number>' (09번 "카드 뱃지"). 예: 'FE 16'
 * 목록은 cohortId를 모아 한 번에 넘긴다. 결과는 cohortId 문자열 → 문구, 찾지 못한 기수는 빠진다.
 */
// SPEC: 09 PM 결정(2026-12-16) web·admin이 같은 규칙을 쓰도록 이 한 곳에서 만든다
export const getCohortBadges = async (
  cohortIds: readonly (Types.ObjectId | null | undefined)[],
): Promise<Map<string, string>> => {
  const badges = new Map<string, string>();
  const ids = cohortIds.filter((id) => id);
  if (ids.length === 0) return badges;

  const cohorts = await Cohort.find({ _id: { $in: ids } }, { courseId: 1, number: 1 }).lean<
    BadgeCohort[]
  >();
  const courses = await Course.find(
    { _id: { $in: cohorts.map((cohort) => cohort.courseId) } },
    { code: 1 },
  ).lean<BadgeCourse[]>();
  const codeById = new Map(courses.map((course) => [String(course._id), course.code]));
  for (const cohort of cohorts) {
    const code = codeById.get(String(cohort.courseId));
    if (code) badges.set(String(cohort._id), `${code} ${cohort.number}`);
  }
  return badges;
};
