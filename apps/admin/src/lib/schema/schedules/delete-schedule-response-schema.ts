import { z } from 'zod';

/** 04번 DELETE /api/schedules/[id] 응답 */
export const deleteScheduleResponseSchema = z.object({ deletedCount: z.int().min(0) });

export type DeleteScheduleResponse = z.infer<typeof deleteScheduleResponseSchema>;
