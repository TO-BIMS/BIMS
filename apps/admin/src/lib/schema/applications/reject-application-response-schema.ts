import { emailResultSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 05번 POST /api/applications/[id]/reject 응답 */
export const rejectApplicationResponseSchema = z.object({ email: emailResultSchema });

export type RejectApplicationResponse = z.infer<typeof rejectApplicationResponseSchema>;
