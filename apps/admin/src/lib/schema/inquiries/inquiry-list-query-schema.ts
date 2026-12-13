import { INQUIRY_STATUSES, INQUIRY_TYPES } from '@repo/db/constants';
import { adminPageQuerySchema, idSchema, optionalQueryText } from '@repo/db/schemas';
import { z } from 'zod';

/** 11번 `InquiryListQuery` */
export const inquiryListQuerySchema = adminPageQuerySchema.extend({
  type: z.enum(INQUIRY_TYPES).optional(),
  courseId: idSchema.optional(),
  status: z.enum(INQUIRY_STATUSES).optional(),
  /** 이름·이메일·내용 부분 일치 */
  q: optionalQueryText,
});

export type InquiryListQuery = z.input<typeof inquiryListQuerySchema>;
