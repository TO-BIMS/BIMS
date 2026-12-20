import {
  classTimeSchema,
  idSchema,
  isoDateSchema,
  isoDateTimeSchema,
  recruitStateSchema,
} from '@repo/db/schemas';
import { z } from 'zod';

/** 04번 `CohortSummary` */
export const cohortSummarySchema = z.object({
  /** 메인 카드 "지원하기"의 신청 폼 주소 /apply/[cohortId] (2026-12-20 PM 결정) */
  id: idSchema,
  number: z.int(),
  /** cohorts.name, 예: "FE 16기" */
  name: z.string(),
  recruitState: recruitStateSchema,
  recruitStartAt: isoDateTimeSchema,
  recruitEndAt: isoDateTimeSchema,
  startDate: isoDateSchema,
  endDate: isoDateSchema,
  /** 메인 카드 "수업 시간"·"정원" (2026-12-20 PM 결정) */
  classTime: classTimeSchema,
  capacity: z.int(),
});

export type CohortSummary = z.infer<typeof cohortSummarySchema>;
