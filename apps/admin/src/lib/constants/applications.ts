import type { ApplicationStatus } from '@repo/db/constants';

/** 신청 상태 이름 (05번, ADM-07·08) */
export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  SUBMITTED: '접수',
  REVIEWING: '검토 중',
  ACCEPTED: '확정 대기',
  CONFIRMED: '수강 확정',
  REJECTED: '불합격',
  CANCELED: '합격 취소',
};
