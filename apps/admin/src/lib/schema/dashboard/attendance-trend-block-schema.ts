import { idSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 15번 `AttendanceTrendBlock` (GET /api/dashboard/attendance-trend, admin+) */
export const attendanceTrendBlockSchema = z.object({
  /** 'YYYY-MM' 6개, 오래된 순 */
  months: z.array(z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/)).length(6),
  courses: z.array(
    z.object({
      courseId: idSchema,
      code: z.string(),
      name: z.string(),
      /** months와 같은 순서. 수업이 없던 달은 null */
      rates: z.array(z.number().nullable()).length(6),
    }),
  ),
});

export type AttendanceTrendBlock = z.infer<typeof attendanceTrendBlockSchema>;
