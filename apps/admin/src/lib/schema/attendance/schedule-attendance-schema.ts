import { idSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { attendanceRowSchema } from './attendance-row-schema';

/** 08번 `ScheduleAttendance` (GET /api/attendances?scheduleId=) */
export const scheduleAttendanceSchema = z.object({
  schedule: z.object({
    id: idSchema,
    cohortId: idSchema,
    cohortName: z.string(),
    title: z.string(),
    startAt: isoDateTimeSchema,
    endAt: isoDateTimeSchema,
    canceledAt: isoDateTimeSchema.nullable(),
  }),
  /** DROP 제외 수강생 전원, 이름순 */
  rows: z.array(attendanceRowSchema),
  serverTime: isoDateTimeSchema,
});

export type ScheduleAttendance = z.infer<typeof scheduleAttendanceSchema>;
