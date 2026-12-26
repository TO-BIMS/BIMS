import { idSchema, isoDateSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { scheduleItemTypeSchema } from '../schedules/schedule-type-schema';

/** 15번 `WeekItem`. 기수 상세(19번)의 이번 주 일정도 쓴다 */
export const weekItemSchema = z.object({
  /** 이번 주 전에 시작한 일정은 월요일 */
  date: isoDateSchema,
  type: scheduleItemTypeSchema,
  /** 서버가 만든 문구 그대로 표시 */
  title: z.string(),
  /** null = 전체 일정 */
  cohortId: idSchema.nullable(),
  cohortName: z.string().nullable(),
  /** 기수 뱃지. 예: 'FE 16', 전체 일정이면 null (10번 "기수 뱃지") */
  cohortBadge: z.string().nullable(),
  /** CLASS만. 있으면 제목 옆에 "휴강" 뱃지 */
  canceledAt: isoDateTimeSchema.nullable(),
});

export type WeekItem = z.infer<typeof weekItemSchema>;

/** 15번 `WeekBlock` (GET /api/dashboard/week). 이번 주 주요 일정 */
export const weekBlockSchema = z.object({
  /** 이번 주 월요일(KST) */
  from: isoDateSchema,
  /** 일요일 */
  to: isoDateSchema,
  /** 날짜 순 */
  items: z.array(weekItemSchema),
});

export type WeekBlock = z.infer<typeof weekBlockSchema>;
