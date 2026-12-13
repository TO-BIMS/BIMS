import { SCHEDULE_SOURCES } from '@repo/db/constants';
import { idSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { scheduleTypeSchema } from './schedule-type-schema';

/** 04번 `Schedule` (GET /api/schedules: startAt 순, 15번 WeekBlock도 쓴다) */
export const scheduleSchema = z.object({
  id: idSchema,
  /** null = 공통 일정 */
  cohortId: idSchema.nullable(),
  cohortName: z.string().nullable(),
  type: scheduleTypeSchema,
  title: z.string(),
  startAt: isoDateTimeSchema,
  endAt: isoDateTimeSchema,
  recurrenceId: idSchema.nullable(),
  source: z.enum(SCHEDULE_SOURCES),
  canceledAt: isoDateTimeSchema.nullable(),
});

export type Schedule = z.infer<typeof scheduleSchema>;
