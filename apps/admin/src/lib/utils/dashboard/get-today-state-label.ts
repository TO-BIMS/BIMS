import type { TodayCohort } from '@/lib/schema/dashboard';

/** 금일 출결 요약의 상태 문구 (15번 "계산 규칙") */
export const getTodayStateLabel = (cohort: Pick<TodayCohort, 'state' | 'isTeamProject'>) => {
  if (cohort.state === 'NO_CLASS') return '수업 없음';
  if (cohort.state === 'BEFORE') return '수업 전';
  if (cohort.state === 'ENDED') return '수업 종료';

  // 남은 상태는 IN_CLASS 하나다
  if (cohort.isTeamProject) return '팀 프로젝트';
  return '수업 중';
};
