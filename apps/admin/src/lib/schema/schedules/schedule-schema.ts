import { SCHEDULE_SOURCES } from '@repo/db/constants';
import { adminRefSchema, idSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { scheduleItemTypeSchema } from './schedule-type-schema';

/** 04번 `Schedule` (GET /api/schedules: startAt 순) */
export const scheduleSchema = z.object({
  /** null = 기수·팀 프로젝트에서 만든 기간(수정·삭제 불가) */
  id: idSchema.nullable(),
  /** null = 전체 일정 */
  cohortId: idSchema.nullable(),
  cohortName: z.string().nullable(),
  /** 기수 뱃지. 예: 'FE 16', 전체 일정이면 null (10번 "기수 뱃지") */
  cohortBadge: z.string().nullable(),
  /** LEAVE만 */
  adminUser: adminRefSchema.nullable(),
  type: scheduleItemTypeSchema,
  title: z.string(),
  startAt: isoDateTimeSchema,
  endAt: isoDateTimeSchema,
  recurrenceId: idSchema.nullable(),
  /** 만든 기간은 null */
  source: z.enum(SCHEDULE_SOURCES).nullable(),
  canceledAt: isoDateTimeSchema.nullable(),
});

export type Schedule = z.infer<typeof scheduleSchema>;
