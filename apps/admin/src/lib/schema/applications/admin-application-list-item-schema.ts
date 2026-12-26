import { APPLICATION_STATUSES } from '@repo/db/constants';
import { idSchema, isoDateTimeSchema, pageResponse } from '@repo/db/schemas';
import { z } from 'zod';

import { inviteSummarySchema } from '../invites';

/** 05번 `AdminApplicationListItem` (GET /api/applications → Page, 신청일 내림차순) */
export const adminApplicationListItemSchema = z.object({
  id: idSchema,
  cohortId: idSchema,
  cohortName: z.string(),
  /** 기수 뱃지. 예: 'FE 16' (10번 "기수 뱃지") */
  cohortBadge: z.string(),
  name: z.string(),
  email: z.string(),
  status: z.enum(APPLICATION_STATUSES),
  hasPortfolio: z.boolean(),
  hasEssay: z.boolean(),
  /** 신청일 */
  createdAt: isoDateTimeSchema,
  decidedAt: isoDateTimeSchema.nullable(),
  /** 확정 대기(ACCEPTED)일 때만 최신 초대 코드, 나머지는 null */
  invite: inviteSummarySchema.nullable(),
});

export type AdminApplicationListItem = z.infer<typeof adminApplicationListItemSchema>;

/** GET /api/applications 응답 */
export const adminApplicationPageSchema = pageResponse(adminApplicationListItemSchema);

export type AdminApplicationPage = z.infer<typeof adminApplicationPageSchema>;
