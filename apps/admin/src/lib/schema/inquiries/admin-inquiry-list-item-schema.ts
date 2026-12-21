import { INQUIRY_STATUSES, INQUIRY_TYPES } from '@repo/db/constants';
import { idSchema, isoDateTimeSchema, pageResponse } from '@repo/db/schemas';
import { z } from 'zod';

/** 11번 `AdminInquiryListItem` (GET /api/inquiries → Page, 접수일 내림차순) */
export const adminInquiryListItemSchema = z.object({
  id: idSchema,
  name: z.string(),
  email: z.string(),
  type: z.enum(INQUIRY_TYPES),
  course: z.object({ id: idSchema, name: z.string() }).nullable(),
  status: z.enum(INQUIRY_STATUSES),
  /** 내용 앞 50자 */
  contentPreview: z.string(),
  createdAt: isoDateTimeSchema,
  repliedAt: isoDateTimeSchema.nullable(),
});

export type AdminInquiryListItem = z.infer<typeof adminInquiryListItemSchema>;

export const adminInquiryPageSchema = pageResponse(adminInquiryListItemSchema);

export type AdminInquiryPage = z.infer<typeof adminInquiryPageSchema>;
