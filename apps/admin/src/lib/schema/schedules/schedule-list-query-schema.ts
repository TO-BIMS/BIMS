import { idSchema, isoDateSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { diffIsoDates } from '@/lib/utils/date';

/** 04번 `ScheduleListQuery`. to는 from 이상, 최대 62일 범위 */
export const scheduleListQuerySchema = z
  .object({
    /** 생략하면 주요 일정(일반 수업 제외), 주면 그 기수의 캘린더 */
    cohortId: idSchema.optional(),
    from: isoDateSchema,
    to: isoDateSchema,
  })
  .refine(
    (value) => {
      const days = diffIsoDates(value.from, value.to);
      return days >= 0 && days + 1 <= 62; // 시작일·종료일 포함 62일
    },
    { path: ['to'], message: '조회 기간은 시작일부터 62일 이내여야 합니다.' },
  );

export type ScheduleListQuery = z.infer<typeof scheduleListQuerySchema>;
