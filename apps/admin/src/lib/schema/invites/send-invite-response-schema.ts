import { emailResultSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** POST /api/applications/[id]/invite (05번)와 /api/students/[id]/invite (07번) 응답 */
export const sendInviteResponseSchema = z.object({
  inviteExpiresAt: isoDateTimeSchema,
  email: emailResultSchema,
});

export type SendInviteResponse = z.infer<typeof sendInviteResponseSchema>;
