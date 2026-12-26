import type { CohortStatus } from '@repo/db/constants';

/** 기수 선택 상자의 상태 이름 (ADM-11·12) */
export const COHORT_STATUS_LABELS: Record<CohortStatus, string> = {
  RECRUITING: '모집 중',
  IN_PROGRESS: '진행 중',
  ENDED: '종료',
};

/** ADM-05 목록과 폼의 짧은 이름 (2026-12-24 PM 결정) */
export const COHORT_STATUS_SHORT_LABELS: Record<CohortStatus, string> = {
  RECRUITING: '모집',
  IN_PROGRESS: '진행',
  ENDED: '종료',
};

/** 비공개 과정은 web 상세가 404라서 링크 대신 보여 준다 (2026-12-24 PM 결정) */
export const HIDDEN_COURSE_MESSAGE =
  '비공개 과정은 상세 페이지를 볼 수 없습니다. 과정을 공개하면 볼 수 있습니다.';

/** ADM-22 탭. 주소의 ?tab= 값 (19번) */
export const COHORT_DETAIL_TAB_LABELS = {
  students: '수강생 목록',
  calendar: '기수 캘린더',
  assignments: '수업 과제',
  'team-projects': '팀 프로젝트',
};
