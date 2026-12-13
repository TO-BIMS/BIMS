import { z } from 'zod';

/** 11번 `ReplyInquiryRequest` (POST /api/inquiries/[id]/reply). trim 1~5,000자 */
export const replyInquiryRequestSchema = z.object({ body: z.string().trim().min(1).max(5000) });

export type ReplyInquiryRequest = z.infer<typeof replyInquiryRequestSchema>;
