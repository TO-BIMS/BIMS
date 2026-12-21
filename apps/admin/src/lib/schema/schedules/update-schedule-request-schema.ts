import { idSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { scheduleTypeSchema } from './schedule-type-schema';

/** 04번 `UpdateScheduleRequest` (PATCH /api/schedules/[id]) */
export const updateScheduleRequestSchema = z.object({
  /** CLASS ↔ 다른 유형, LEAVE ↔ 다른 유형은 서버가 400 */
  type: scheduleTypeSchema.optional(),
  /** LEAVE만 */
  adminUserId: idSchema.optional(),
  /** LEAVE는 보내도 저장하지 않는다 */
  title: z.string().trim().min(1).max(50).optional(),
  /** scope=following이면 시각(HH:mm)만 각 일정에 적용 */
  startAt: isoDateTimeSchema.optional(),
  endAt: isoDateTimeSchema.optional(),
  /** CLASS만. true = 휴강, false = 휴강 취소 */
  canceled: z.boolean().optional(),
});

export type UpdateScheduleRequest = z.infer<typeof updateScheduleRequestSchema>;
