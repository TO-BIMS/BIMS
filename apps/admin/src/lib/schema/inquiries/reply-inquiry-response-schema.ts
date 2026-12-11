import { emailResultSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { adminInquiryDetailSchema } from './admin-inquiry-detail-schema';

/** 11번 POST /api/inquiries/[id]/reply 응답 */
export const replyInquiryResponseSchema = z.object({
  inquiry: adminInquiryDetailSchema,
  email: emailResultSchema,
});

export type ReplyInquiryResponse = z.infer<typeof replyInquiryResponseSchema>;
