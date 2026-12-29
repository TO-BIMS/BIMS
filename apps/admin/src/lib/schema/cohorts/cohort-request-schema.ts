import {
  classTimeSchema,
  idSchema,
  isoDateSchema,
  isoDateTimeSchema,
  recruitOptionSchema,
  storageKeySchema,
} from '@repo/db/schemas';
import { utcToKstDate } from '@repo/utils';
import { z } from 'zod';

import { cohortStatusSchema } from './cohort-status-schema';

/** 담당자 0~10명, 중복 없음. 역할·활성 여부는 서버가 DB에서 확인한다(04번) */
const staffIdsSchema = z
  .array(idSchema)
  .max(10)
  .refine((ids) => new Set(ids).size === ids.length, '같은 담당자를 두 번 선택할 수 없습니다.');

/** CohortRequest의 courseId를 뺀 필드. UpdateCohortRequest도 쓴다 */
export const cohortFields = {
  /** 1 이상 정수, 과정 안에서 unique */
  number: z.int().min(1),
  /** trim 1~30자 */
  name: z.string().trim().min(1).max(30),
  /** 1~999 정수 */
  capacity: z.int().min(1).max(999),
  /** 관리자 입력(KST → UTC) */
  recruitStartAt: isoDateTimeSchema,
  recruitEndAt: isoDateTimeSchema,
  startDate: isoDateSchema,
  endDate: isoDateSchema,
  status: cohortStatusSchema,
  classTime: classTimeSchema,
  /** 0~10명, 이름 trim 1~20자, 배열 순서 = order */
  instructors: z
    .array(z.object({ name: z.string().trim().min(1).max(20), imageKey: storageKeySchema }))
    .max(10),
  /** role이 manager인 계정 */
  classManagerIds: staffIdsSchema,
  /** role이 admin인 계정 */
  adminIds: staffIdsSchema,
  options: z.object({ portfolio: recruitOptionSchema, essay: recruitOptionSchema }),
};

type CohortPeriod = {
  recruitStartAt: string;
  recruitEndAt: string;
  startDate: string;
  endDate: string;
};

/** recruitEndAt > recruitStartAt, 모집 마감일(KST) < startDate, endDate >= startDate */
export const checkCohortPeriod = (value: CohortPeriod, ctx: z.RefinementCtx) => {
  if (Date.parse(value.recruitEndAt) <= Date.parse(value.recruitStartAt)) {
    ctx.addIssue({
      code: 'custom',
      path: ['recruitEndAt'],
      message: '모집 종료는 모집 시작보다 늦어야 합니다.',
    });
  }
  // SPEC: 04 PM 결정(2026-12-29) 개강일과 같은 날도 막는다
  if (utcToKstDate(new Date(value.recruitEndAt)) >= value.startDate) {
    ctx.addIssue({
      code: 'custom',
      path: ['recruitEndAt'],
      message: '모집 마감일은 개강일보다 빨라야 합니다.',
    });
  }
  if (value.endDate < value.startDate) {
    ctx.addIssue({
      code: 'custom',
      path: ['endDate'],
      message: '종료일은 개강일과 같거나 늦어야 합니다.',
    });
  }
};

/** 04번 `CohortRequest` (POST /api/cohorts) */
export const cohortRequestSchema = z
  .object({ courseId: idSchema, ...cohortFields })
  .superRefine(checkCohortPeriod);

export type CohortRequest = z.infer<typeof cohortRequestSchema>;
