import { idSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 08번 GET /api/attendances 요청 `{ scheduleId: Id }` */
export const scheduleAttendanceQuerySchema = z.object({ scheduleId: idSchema });

export type ScheduleAttendanceQuery = z.infer<typeof scheduleAttendanceQuerySchema>;
