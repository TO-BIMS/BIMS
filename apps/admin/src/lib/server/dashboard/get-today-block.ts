import 'server-only';

import { Cohort, connectDB } from '@repo/db';
import { getCohortStatus, utcToKstDate } from '@repo/utils';

import type { TodayBlock, TodayCohort } from '@/lib/schema/dashboard';
import { buildTodayCohorts } from '@/lib/server/cohort-detail';
import type { CohortRecord } from '@/lib/server/cohorts';

/** 수업이 시작된 기수만 더한다. 출석률은 기수별 출석률의 평균이 아니라 합계끼리 나눈 값 */
const toSummary = (cohorts: TodayCohort[]): TodayBlock['summary'] => {
  const started = cohorts.filter(({ state }) => state === 'IN_CLASS' || state === 'ENDED');
  if (started.length === 0) return null;
  const sum = { total: 0, present: 0, late: 0, unconfirmed: 0 };
  for (const cohort of started) {
    sum.total += cohort.total;
    sum.present += cohort.present;
    sum.late += cohort.late;
    sum.unconfirmed += cohort.unconfirmed;
  }
  // SPEC: 15 PM 결정(2026-12-18) 대상이 0명이면 합계는 그대로 주고 rate만 null
  const rate = sum.total === 0 ? null : Math.round((sum.present / sum.total) * 100);
  return { ...sum, rate };
};

/** GET /api/dashboard/today (15번). 진행 중 기수, 개강일 순 */
export const getTodayBlock = async (): Promise<TodayBlock> => {
  await connectDB();
  const now = new Date();
  const records = await Cohort.find({ status: 'IN_PROGRESS' })
    .sort({ startDate: 1, _id: 1 })
    .lean<CohortRecord[]>();
  // 수료일이 지난 기수는 저장된 상태와 상관없이 종료라 뺀다 (04번 "자동 종료")
  const inProgress = records.filter((cohort) => getCohortStatus(cohort, now) !== 'ENDED');
  const cohorts = await buildTodayCohorts(inProgress, now);
  return { date: utcToKstDate(now), summary: toSummary(cohorts), cohorts };
};
