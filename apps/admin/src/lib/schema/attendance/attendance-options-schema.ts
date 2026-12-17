import { idSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 08번 `AttendanceOptions` (GET /api/attendances/options). 과정·기수 목록은 04번 GET /api/cohorts */
export const attendanceOptionsSchema = z.object({
  /** 그 기수의 date(기본 오늘, KST) CLASS 일정. 시작 시각 순, 수업이 없으면 [] */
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
