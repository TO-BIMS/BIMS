import { emailResultSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 07번 POST /api/students/[id]/invite 응답 */
export const sendInviteResponseSchema = z.object({
  inviteExpiresAt: isoDateTimeSchema,
  email: emailResultSchema,
});

export type SendInviteResponse = z.infer<typeof sendInviteResponseSchema>;
