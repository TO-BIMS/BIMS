import { z } from 'zod';

import { BOARD_REPORT_REASON_MAX } from '@/lib/constants';

/** 10번 `BoardReportRequest` = { reason: trim 후 1~300자 }. 신고 모달과 서버가 같이 쓴다 */
export const boardReportRequestSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, '신고 사유를 입력해 주세요.')
    .max(BOARD_REPORT_REASON_MAX, `신고 사유는 ${BOARD_REPORT_REASON_MAX}자 이내로 입력해 주세요.`),
});

export type BoardReportRequest = z.infer<typeof boardReportRequestSchema>;
