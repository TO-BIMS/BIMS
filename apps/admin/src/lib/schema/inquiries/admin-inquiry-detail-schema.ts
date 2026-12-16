import { INQUIRY_STATUSES } from '@repo/db/constants';
import { adminRefSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { adminInquiryListItemSchema } from './admin-inquiry-list-item-schema';

/** 11번 `AdminInquiryDetail` */
export const adminInquiryDetailSchema = adminInquiryListItemSchema.extend({
  content: z.string(),
  /** 관리자가 상태를 바꾼 기록만. 접수 시각은 createdAt (11번, 2026-12-16) */
  statusHistory: z.array(
    z.object({
      from: z.enum(INQUIRY_STATUSES),
      to: z.enum(INQUIRY_STATUSES),
      by: adminRefSchema,
      at: isoDateTimeSchema,
    }),
  ),
  reply: z
    .object({ body: z.string(), sentBy: adminRefSchema, sentAt: isoDateTimeSchema })
    .nullable(),
});

export type AdminInquiryDetail = z.infer<typeof adminInquiryDetailSchema>;
