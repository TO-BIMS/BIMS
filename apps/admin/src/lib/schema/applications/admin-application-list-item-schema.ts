import { APPLICATION_STATUSES } from '@repo/db/constants';
import { idSchema, isoDateTimeSchema, pageResponse } from '@repo/db/schemas';
import { z } from 'zod';

/** 05번 `AdminApplicationListItem` (GET /api/applications → Page, 신청일 내림차순) */
export const adminApplicationListItemSchema = z.object({
  id: idSchema,
  cohortId: idSchema,
  cohortName: z.string(),
  name: z.string(),
  email: z.string(),
  status: z.enum(APPLICATION_STATUSES),
  hasPortfolio: z.boolean(),
  hasEssay: z.boolean(),
  /** 신청일 */
  createdAt: isoDateTimeSchema,
  decidedAt: isoDateTimeSchema.nullable(),
});

export type AdminApplicationListItem = z.infer<typeof adminApplicationListItemSchema>;

/** GET /api/applications 응답 */
export const adminApplicationPageSchema = pageResponse(adminApplicationListItemSchema);

export type AdminApplicationPage = z.infer<typeof adminApplicationPageSchema>;
