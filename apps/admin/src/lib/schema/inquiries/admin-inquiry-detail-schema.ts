import { INQUIRY_STATUSES } from '@repo/db/constants';
import { adminRefSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { adminInquiryListItemSchema } from './admin-inquiry-list-item-schema';

/** 11번 `AdminInquiryDetail` */
export const adminInquiryDetailSchema = adminInquiryListItemSchema.extend({
  content: z.string(),
  statusHistory: z.array(
    z.object({
      from: z.enum(INQUIRY_STATUSES).nullable(),
      to: z.enum(INQUIRY_STATUSES),
      /** null = 접수(시스템) */
      by: adminRefSchema.nullable(),
      at: isoDateTimeSchema,
    }),
  ),
  reply: z
    .object({ body: z.string(), sentBy: adminRefSchema, sentAt: isoDateTimeSchema })
    .nullable(),
});

export type AdminInquiryDetail = z.infer<typeof adminInquiryDetailSchema>;
