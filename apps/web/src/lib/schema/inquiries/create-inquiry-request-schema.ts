import { INQUIRY_CONTENT_MAX_LENGTH, INQUIRY_TYPES } from '@repo/db/constants';
import { agree, emailInput, idSchema, personNameInput } from '@repo/db/schemas';
import { z } from 'zod';

/** 11번 `CreateInquiryRequest` (POST /api/inquiries) */
export const createInquiryRequestSchema = z.object({
  name: personNameInput,
  email: emailInput,
  type: z.enum(INQUIRY_TYPES, '문의 유형을 선택해 주세요.'),
  /** 04번 CourseCard.id. 없는 과정이면 400 (fields.courseId) — route에서 확인 */
  courseId: idSchema.nullable(),
  /** trim 1~1000자 */
  content: z
    .string()
    .trim()
    .min(1, '문의 내용을 입력해 주세요.')
    .max(INQUIRY_CONTENT_MAX_LENGTH, '문의 내용은 1,000자 이내로 입력해 주세요.'),
  agreeInquiry: agree,
  realEmailConfirmed: z.literal(true),
  /** honeypot */
  website: z.string().optional(),
});

export type CreateInquiryRequest = z.infer<typeof createInquiryRequestSchema>;
