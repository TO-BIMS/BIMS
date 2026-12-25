import { ACCEPTANCE_CANCEL_TYPES } from '@repo/db/constants';
import { emailResultSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 05번 `CancelAcceptanceRequest` (POST /api/applications/[id]/cancel) */
export const cancelAcceptanceRequestSchema = z.object({
  type: z.enum(ACCEPTANCE_CANCEL_TYPES),
  /** trim 0~200자 */
  memo: z.string().trim().max(200).optional(),
});

export type CancelAcceptanceRequest = z.infer<typeof cancelAcceptanceRequestSchema>;

export const cancelAcceptanceResponseSchema = z.object({ email: emailResultSchema });

export type CancelAcceptanceResponse = z.infer<typeof cancelAcceptanceResponseSchema>;
