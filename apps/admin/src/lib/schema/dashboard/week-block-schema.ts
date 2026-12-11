import { isoDateSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { scheduleSchema } from '../schedules/schedule-schema';

/** 15번 `WeekBlock` (GET /api/dashboard/week) */
export const weekBlockSchema = z.object({
  /** 이번 주 월요일(KST) */
  from: isoDateSchema,
  /** 일요일 */
  to: isoDateSchema,
  /** 04번 Schedule, 휴강 포함(canceledAt 표시) */
  schedules: z.array(scheduleSchema),
});

export type WeekBlock = z.infer<typeof weekBlockSchema>;
