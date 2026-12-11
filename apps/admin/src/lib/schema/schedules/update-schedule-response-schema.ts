import { z } from 'zod';

/** 04번 PATCH /api/schedules/[id] 응답 */
export const updateScheduleResponseSchema = z.object({ updatedCount: z.int().min(0) });

export type UpdateScheduleResponse = z.infer<typeof updateScheduleResponseSchema>;
