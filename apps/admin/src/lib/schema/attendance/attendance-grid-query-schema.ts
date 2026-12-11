import { idSchema, isoDateSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { diffIsoDates } from '@/lib/utils/date';

/** 08번 `AttendanceGridQuery`. 최대 62일 */
export const attendanceGridQuerySchema = z
  .object({ cohortId: idSchema, from: isoDateSchema, to: isoDateSchema })
  .refine(
    (value) => {
      const days = diffIsoDates(value.from, value.to);
      return days >= 0 && days + 1 <= 62; // 시작일·종료일 포함 62일
    },
    { path: ['to'], message: '조회 기간은 시작일부터 62일 이내여야 합니다.' },
  );

export type AttendanceGridQuery = z.infer<typeof attendanceGridQuerySchema>;
