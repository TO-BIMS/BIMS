import { finalStatusSchema, idSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 08번 `AttendanceGrid` (GET /api/attendances/grid) */
export const attendanceGridSchema = z.object({
  students: z.array(z.object({ id: idSchema, name: z.string() })),
  /** CLASS만 */
  schedules: z.array(
    z.object({
      id: idSchema,
      startAt: isoDateTimeSchema,
      canceledAt: isoDateTimeSchema.nullable(),
    }),
  ),
  cells: z.array(
    z.object({
      studentId: idSchema,
      scheduleId: idSchema,
      attendanceId: idSchema.nullable(),
      finalStatus: finalStatusSchema.nullable(),
    }),
  ),
});

export type AttendanceGrid = z.infer<typeof attendanceGridSchema>;
