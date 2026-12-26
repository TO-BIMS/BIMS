import type { InquiryStatus, InquiryType } from '@repo/db/constants';

/** 문의 유형 이름 (11번, ADM-18) */
export const INQUIRY_TYPE_LABELS: Record<InquiryType, string> = {
  APPLY: '수강 신청',
  CURRICULUM: '커리큘럼',
  COST: '비용·지원금',
  ETC: '기타',
};

/** 처리 상태 이름 (11번, ADM-18) */
export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  OPEN: '미처리',
  IN_PROGRESS: '처리 중',
  ANSWERED: '답변 완료',
};
