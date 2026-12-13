import { MEMBER_STATUSES } from '@repo/db/constants';
import { idSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 10번 `MemberListItem` (GET /api/members → Page) */
export const memberListItemSchema = z.object({
  id: idSchema,
  email: z.string(),
  nickname: z.string(),
  badges: z.array(z.string()),
  status: z.enum(MEMBER_STATUSES),
  ban: z
    .object({
      reason: z.string(),
      bannedAt: isoDateTimeSchema,
      expiresAt: isoDateTimeSchema.nullable(),
    })
    .nullable(),
  isDemo: z.boolean(),
  /** 가입일 */
  createdAt: isoDateTimeSchema,
});

export type MemberListItem = z.infer<typeof memberListItemSchema>;
