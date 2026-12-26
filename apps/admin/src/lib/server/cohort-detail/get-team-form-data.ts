import 'server-only';

import { ApiError } from '@repo/api';
import { getCohortBadges } from '@repo/db';
import { idSchema } from '@repo/db/schemas';

import { findCohort } from '@/lib/server/cohorts';

import { listCohortStudents } from './list-cohort-students';
import { listTeamProjects } from './team-projects';

/** 팀 등록·수정 페이지가 쓰는 값. 기수나 차수가 없거나 서로 맞지 않으면 null */
export const getTeamFormData = async (cohortId: string, teamProjectId: string) => {
  if (!idSchema.safeParse(cohortId).success) return null;
  const cohort = await findCohort(cohortId).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  });
  if (!cohort) return null;
  // SPEC: 19 차수 하나를 조회하는 API가 없어 목록에서 찾는다 (2026-12-25 PM 결정)
  const teamProject = (await listTeamProjects(cohortId)).find(({ id }) => id === teamProjectId);
  if (!teamProject) return null;
  const [cohortBadges, students] = await Promise.all([
    getCohortBadges([cohort._id]),
    listCohortStudents(cohortId),
  ]);
  return {
    cohort: { id: cohortId, badge: cohortBadges.get(cohortId)! },
    teamProject,
    students,
  };
};
