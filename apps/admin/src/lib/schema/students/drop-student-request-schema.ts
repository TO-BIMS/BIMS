import { DROP_TYPES } from '@repo/db/constants';
import { z } from 'zod';

/** 07번 `DropStudentRequest` (POST /api/students/[id]/drop) */
export const dropStudentRequestSchema = z.object({
  type: z.enum(DROP_TYPES),
  /** trim 1~200자 */
  reason: z.string().trim().min(1).max(200),
});

export type DropStudentRequest = z.infer<typeof dropStudentRequestSchema>;
