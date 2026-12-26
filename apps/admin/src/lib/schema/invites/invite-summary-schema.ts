import { inviteStateSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 06번 `InviteSummary`: 가장 최근 초대 코드. 코드 문자열은 내보내지 않는다 */
export const inviteSummarySchema = z.object({
  state: inviteStateSchema,
  expiresAt: isoDateTimeSchema,
  emailFailed: z.boolean(),
});

export type InviteSummary = z.infer<typeof inviteSummarySchema>;
