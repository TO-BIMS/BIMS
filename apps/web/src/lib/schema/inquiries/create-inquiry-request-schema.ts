import { INQUIRY_CONTENT_MAX_LENGTH, INQUIRY_TYPES } from '@repo/db/constants';
import { agree, emailInput, idSchema, personNameInput } from '@repo/db/schemas';
import { z } from 'zod';

/** 11번 `CreateInquiryRequest` (POST /api/inquiries) */
export const createInquiryRequestSchema = z.object({
  name: personNameInput,
  email: emailInput,
  type: z.enum(INQUIRY_TYPES),
  /** 04번 CourseCard.id. 없는 과정이면 400 (fields.courseId) — route에서 확인 */
  courseId: idSchema.nullable(),
  /** trim 1~1000자 */
  content: z.string().trim().min(1).max(INQUIRY_CONTENT_MAX_LENGTH),
  agreeInquiry: agree,
  realEmailConfirmed: z.literal(true),
  /** honeypot */
  website: z.string().optional(),
});

export type CreateInquiryRequest = z.infer<typeof createInquiryRequestSchema>;
