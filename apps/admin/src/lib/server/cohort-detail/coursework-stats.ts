import 'server-only';

import { Assignment, AssignmentSubmission, TeamProject } from '@repo/db';

import type { CohortRecord } from '@/lib/server/cohorts';

/** 마감이 지난 과제의 제출(수강생 id)과 팀 프로젝트. 기수별 계산은 아래 두 함수가 한다 */
export const loadCoursework = async (cohorts: CohortRecord[], now: Date) => {
  const cohortId = { $in: cohorts.map((cohort) => cohort._id) };
  const [assignments, projects] = await Promise.all([
    Assignment.find({ cohortId, dueAt: { $lt: now } }, { cohortId: 1 }).lean(),
    TeamProject.find({ cohortId }, { cohortId: 1, round: 1, 'teams.progress': 1 }).lean(),
  ]);
  const submissions = await AssignmentSubmission.find(
    { assignmentId: { $in: assignments.map((assignment) => assignment._id) } },
    { cohortId: 1, studentId: 1 },
  ).lean();
  return { assignments, submissions, projects };
};

type Coursework = Awaited<ReturnType<typeof loadCoursework>>;

/** 과제 제출률(%)과 미제출 건수. 마감이 지난 과제나 대상 수강생이 없으면 둘 다 null */
export const getAssignmentStats = (
  { assignments, submissions }: Coursework,
  cohortId: string,
  studentIds: Set<string>,
) => {
  const dueCount = assignments.filter((item) => String(item.cohortId) === cohortId).length;
  const total = dueCount * studentIds.size;
  if (total === 0) return { assignmentSubmitRate: null, missingAssignments: null };
  const submitted = submissions.filter(
    (item) => String(item.cohortId) === cohortId && studentIds.has(String(item.studentId)),
  ).length;
  return {
    assignmentSubmitRate: Math.round((submitted / total) * 100),
    missingAssignments: total - submitted,
  };
};

/** 가장 높은 차수에 속한 팀들의 진척 평균(%). 팀이 없으면 null */
export const getProjectProgress = ({ projects }: Coursework, cohortId: string) => {
  const [latest] = projects
    .filter((project) => String(project.cohortId) === cohortId)
    .sort((a, b) => b.round - a.round);
  if (!latest || latest.teams.length === 0) return null;
  let total = 0;
  for (const team of latest.teams) total += team.progress;
  return Math.round(total / latest.teams.length);
};
