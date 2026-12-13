import { idSchema, isoDateSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 08번 `AttendanceOptionsQuery`. date 생략 시 오늘(KST, 서버 시각) */
export const attendanceOptionsQuerySchema = z.object({
  cohortId: idSchema.optional(),
  date: isoDateSchema.optional(),
});

export type AttendanceOptionsQuery = z.infer<typeof attendanceOptionsQuerySchema>;
