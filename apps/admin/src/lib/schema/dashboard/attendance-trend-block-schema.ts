import { idSchema, isoDateSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 15번 `AttendanceTrendBlock` (GET /api/dashboard/attendance-trend, admin+) */
export const attendanceTrendBlockSchema = z.object({
  /** 진행 중 기수 */
  cohorts: z.array(
    z.object({
      cohortId: idSchema,
      cohortName: z.string(),
      /** 개강 주부터 이번 주까지, 수업 없는 주는 null */
      weeks: z.array(z.object({ weekStart: isoDateSchema, rate: z.number().nullable() })),
    }),
  ),
});

export type AttendanceTrendBlock = z.infer<typeof attendanceTrendBlockSchema>;
