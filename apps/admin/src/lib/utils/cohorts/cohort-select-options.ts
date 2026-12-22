import { COHORT_STATUS_LABELS } from '@/lib/constants';
import type { AdminCohortListItem } from '@/lib/schema/cohorts';

/** 과정 선택지. 기수 목록에 있는 과정만, 처음 나온 순서대로 */
export const toCourseOptions = (cohorts: AdminCohortListItem[]) => {
  const courseNames = new Map(cohorts.map((cohort) => [cohort.courseId, cohort.courseName]));
  return [...courseNames].map(([value, label]) => ({ value, label }));
};

/** 고른 과정의 기수 선택지. 'FE 16기 (진행 중)' */
export const toCohortOptions = (cohorts: AdminCohortListItem[], courseId: string) =>
  cohorts
    .filter((cohort) => cohort.courseId === courseId)
    .map((cohort) => ({
      value: cohort.id,
      label: `${cohort.name} (${COHORT_STATUS_LABELS[cohort.status]})`,
    }));
