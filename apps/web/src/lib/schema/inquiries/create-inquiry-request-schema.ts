import { INQUIRY_CONTENT_MAX_LENGTH, INQUIRY_TYPES } from '@repo/db/constants';
import { agree, emailCodeInput, emailInput, idSchema, personNameInput } from '@repo/db/schemas';
import { z } from 'zod';

/** 11번 `CreateInquiryRequest` (POST /api/inquiries) */
export const createInquiryRequestSchema = z.object({
  name: personNameInput,
  email: emailInput,
  /** 메일로 받은 인증번호 (13번) */
  emailCode: emailCodeInput,
  type: z.enum(INQUIRY_TYPES, '문의 유형을 선택해 주세요.'),
  /** 04번 CourseCard.id. 없는 과정이면 400 (fields.courseId) — route에서 확인 */
  courseId: idSchema.nullable(),
  /** trim 1~2000자 */
  content: z
    .string()
    .trim()
    .min(1, '문의 내용을 입력해 주세요.')
    .max(INQUIRY_CONTENT_MAX_LENGTH, '문의 내용은 2,000자 이내로 입력해 주세요.'),
  agreeInquiry: agree,
  /** honeypot */
  website: z.string().optional(),
});

export type CreateInquiryRequest = z.infer<typeof createInquiryRequestSchema>;
