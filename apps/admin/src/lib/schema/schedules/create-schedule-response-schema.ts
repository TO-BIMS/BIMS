import { idSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 04번 POST /api/schedules 응답 (201) */
export const createScheduleResponseSchema = z.object({
  createdCount: z.int().min(0),
  recurrenceId: idSchema.nullable(),
});

export type CreateScheduleResponse = z.infer<typeof createScheduleResponseSchema>;
