import { z } from 'zod';

/** 11번 `ReplyInquiryRequest` (POST /api/inquiries/[id]/reply). trim 1~5,000자 */
export const replyInquiryRequestSchema = z.object({
  // SPEC: 11 PM 결정(2026-12-17) 사람이 입력하는 칸만 한국어 실패 문구
  body: z
    .string()
    .trim()
    .min(1, '답변 내용을 입력해 주세요.')
    .max(5000, '답변 내용은 5,000자 이내로 입력해 주세요.'),
});

export type ReplyInquiryRequest = z.infer<typeof replyInquiryRequestSchema>;
