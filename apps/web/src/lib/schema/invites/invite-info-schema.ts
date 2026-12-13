import { inviteStateSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 06번 `InviteInfo` (GET /api/invites/[code]) */
export const inviteInfoSchema = z.object({
  /** 수강생이 DROPPED면 REVOKED */
  state: inviteStateSchema,
  cohortName: z.string(),
  expiresAt: isoDateTimeSchema,
  /** 로그인 회원이 이 코드로 연동한 본인이면 true. 비로그인은 false */
  linkedToMe: z.boolean(),
});

export type InviteInfo = z.infer<typeof inviteInfoSchema>;
