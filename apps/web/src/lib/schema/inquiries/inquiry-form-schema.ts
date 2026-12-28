import { agree } from '@repo/db/schemas';
import { z } from 'zod';

import { createInquiryRequestSchema } from './create-inquiry-request-schema';

export const inquiryFormSchema = createInquiryRequestSchema.extend({
  agreeInquiry: z.boolean().pipe(agree),
});

export type InquiryFormInput = z.input<typeof inquiryFormSchema>; // 검사 전
export type InquiryFormValues = z.output<typeof inquiryFormSchema>; // 검사 후
