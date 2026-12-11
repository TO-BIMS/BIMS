import { idSchema, isoDateSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

const count = z.int().min(0);

/** 15번 `TodayBlock` (GET /api/dashboard/today) */
export const todayBlockSchema = z.object({
  /** 오늘(KST) */
  date: isoDateSchema,
  /** 휴강 제외, startAt 순 */
  classes: z.array(
    z.object({
      scheduleId: idSchema,
      cohortId: idSchema,
      cohortName: z.string(),
      title: z.string(),
      startAt: isoDateTimeSchema,
      endAt: isoDateTimeSchema,
      /** DROP 제외 수강생 수 */
      total: count,
      /** entryResult PRESENT */
      present: count,
      /** entryResult LATE */
      late: count,
      /** exitResult EARLY_LEAVE */
      earlyLeave: count,
      /** exitResult CHECKED_OUT */
      checkedOut: count,
      /** 입실 기록 없음 (수업 끝나면 미확인) */
      noRecord: count,
    }),
  ),
});

export type TodayBlock = z.infer<typeof todayBlockSchema>;
