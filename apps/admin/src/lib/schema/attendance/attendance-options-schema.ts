import { idSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { cohortStatusSchema } from '../cohorts/cohort-status-schema';

/** 08번 `AttendanceOptions` (GET /api/attendances/options) */
export const attendanceOptionsSchema = z.object({
  /** 진행 중 기수 먼저 */
  cohorts: z.array(z.object({ id: idSchema, name: z.string(), status: cohortStatusSchema })),
  /** cohortId를 주면 그 기수의 date(기본 오늘, KST) CLASS 일정, 안 주면 [] */
  schedules: z.array(
    z.object({
      id: idSchema,
      title: z.string(),
      startAt: isoDateTimeSchema,
      endAt: isoDateTimeSchema,
      canceledAt: isoDateTimeSchema.nullable(),
    }),
  ),
});

export type AttendanceOptions = z.infer<typeof attendanceOptionsSchema>;
