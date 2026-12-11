import { isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { scheduleTypeSchema } from './schedule-type-schema';

/** 04번 `UpdateScheduleRequest` (PATCH /api/schedules/[id]) */
export const updateScheduleRequestSchema = z.object({
  type: scheduleTypeSchema.optional(),
  title: z.string().trim().min(1).max(50).optional(),
  /** scope=following이면 시각(HH:mm)만 각 일정에 적용 */
  startAt: isoDateTimeSchema.optional(),
  endAt: isoDateTimeSchema.optional(),
  /** true = 휴강, false = 휴강 취소 */
  canceled: z.boolean().optional(),
});

export type UpdateScheduleRequest = z.infer<typeof updateScheduleRequestSchema>;
