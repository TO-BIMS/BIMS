import type { AcceptanceCancelType, ApplicationStatus } from '@repo/db/constants';

/** 신청 상태 이름 (05번, ADM-07·08) */
export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  SUBMITTED: '접수',
  REVIEWING: '검토 중',
  ACCEPTED: '확정 대기',
  CONFIRMED: '수강 확정',
  REJECTED: '불합격',
  CANCELED: '합격 취소',
};

/** 합격 취소 구분 이름 (05번, ADM-08) */
export const ACCEPTANCE_CANCEL_TYPE_LABELS: Record<AcceptanceCancelType, string> = {
  DECLINED: '본인 거절',
  NO_RESPONSE: '연락 없음',
};
