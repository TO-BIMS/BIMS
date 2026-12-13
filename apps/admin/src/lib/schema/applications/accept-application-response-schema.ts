import { emailResultSchema, idSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 05번 POST /api/applications/[id]/accept 응답 */
export const acceptApplicationResponseSchema = z.object({
  studentId: idSchema,
  email: emailResultSchema,
});

export type AcceptApplicationResponse = z.infer<typeof acceptApplicationResponseSchema>;
