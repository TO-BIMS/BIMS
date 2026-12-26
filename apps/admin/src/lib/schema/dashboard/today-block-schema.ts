import { idSchema, isoDateSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

const count = z.int().min(0);

/** 15번 `TodayCohort`. 기수 상세(19번)의 당일 출결도 쓴다 */
export const todayCohortSchema = z.object({
  cohortId: idSchema,
  cohortName: z.string(),
  /** 기수 뱃지. 예: 'FE 16' (10번 "기수 뱃지") */
  cohortBadge: z.string(),
  courseCode: z.string(),
  state: z.enum(['NO_CLASS', 'BEFORE', 'IN_CLASS', 'ENDED']),
  /** 오늘이 팀 프로젝트 차수 기간 안 */
  isTeamProject: z.boolean(),
  /** 수업이 없으면 null */
  startAt: isoDateTimeSchema.nullable(),
  endAt: isoDateTimeSchema.nullable(),
  /** DROPPED 제외 수강생 수 */
  total: count,
  present: count,
  late: count,
  unconfirmed: count,
  /** 출석 ÷ 대상 × 100. 수업이 없거나 시작 전이면 null */
  rate: z.number().nullable(),
});

export type TodayCohort = z.infer<typeof todayCohortSchema>;

/** 15번 `TodayBlock` (GET /api/dashboard/today) */
export const todayBlockSchema = z.object({
  /** 오늘(KST) */
  date: isoDateSchema,
  /** 수업이 시작된 기수만 더한 값. 없으면 null */
  summary: z
    .object({
      total: count,
      present: count,
      late: count,
      unconfirmed: count,
      /** 출석 합계 ÷ 대상 합계 × 100. 대상이 0명이면 null */
      rate: z.number().nullable(),
    })
    .nullable(),
  /** 진행 중 기수, 개강일 순 */
  cohorts: z.array(todayCohortSchema),
});

export type TodayBlock = z.infer<typeof todayBlockSchema>;
