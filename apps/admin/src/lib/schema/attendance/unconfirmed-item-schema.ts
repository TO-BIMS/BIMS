import { idSchema, isoDateSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 08번 `UnconfirmedItem` (GET /api/attendances/unconfirmed: 날짜 내림차순) */
export const unconfirmedItemSchema = z.object({
  attendanceId: idSchema.nullable(),
  studentId: idSchema,
  studentName: z.string(),
  cohortId: idSchema,
  cohortName: z.string(),
  scheduleId: idSchema,
  date: isoDateSchema,
  startAt: isoDateTimeSchema,
  reason: z.enum(['NO_CHECK_IN', 'NO_CHECK_OUT']),
});

export type UnconfirmedItem = z.infer<typeof unconfirmedItemSchema>;
