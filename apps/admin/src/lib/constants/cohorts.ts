import type { CohortStatus } from '@repo/db/constants';

/** 기수 선택 상자의 상태 이름 (ADM-11·12) */
export const COHORT_STATUS_LABELS: Record<CohortStatus, string> = {
  RECRUITING: '모집 중',
  IN_PROGRESS: '진행 중',
  ENDED: '종료',
};
