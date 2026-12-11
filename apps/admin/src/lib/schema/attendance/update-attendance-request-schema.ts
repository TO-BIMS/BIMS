import { finalStatusSchema, idSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 08번 `UpdateAttendanceRequest` (PUT /api/attendances) */
export const updateAttendanceRequestSchema = z.object({
  scheduleId: idSchema,
  studentId: idSchema,
  finalStatus: finalStatusSchema.exclude(['UNCONFIRMED']),
  /** trim 1~200자 (history에 남는다) */
  reason: z.string().trim().min(1).max(200),
});

export type UpdateAttendanceRequest = z.infer<typeof updateAttendanceRequestSchema>;
