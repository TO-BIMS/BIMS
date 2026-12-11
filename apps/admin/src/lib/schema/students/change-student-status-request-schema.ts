import { STUDENT_STATUSES } from '@repo/db/constants';
import { z } from 'zod';

/** 07번 `ChangeStudentStatusRequest` (POST /api/students/[id]/status) */
export const changeStudentStatusRequestSchema = z.object({
  to: z.enum(STUDENT_STATUSES).exclude(['DROPPED']),
  /** trim 0~200자 */
  reason: z.string().trim().max(200).optional(),
});

export type ChangeStudentStatusRequest = z.infer<typeof changeStudentStatusRequestSchema>;
