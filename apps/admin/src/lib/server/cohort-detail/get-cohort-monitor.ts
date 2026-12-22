import 'server-only';

import { utcToKstDate } from '@repo/utils';

import type { AdminContext } from '@/lib/auth';
import type { CohortMonitorDetail } from '@/lib/schema/cohort-detail';
import { findCohort, type CohortRecord } from '@/lib/server/cohorts';
import { canAccess } from '@/lib/server/role-permissions';
import { getOperationSettings } from '@/lib/server/settings';
import { averageAttendanceRate, summarizeAttendance } from '@/lib/utils/attendance';

import { buildMonitors } from './build-monitors';
import { loadAttendance, type CohortAttendance } from './load-attendance';
import { buildTodayCohorts } from './today-cohorts';
import { getWeekBlock } from './week-block';

const toMonth = (date: Date) => utcToKstDate(date).slice(0, 7);

/** 'YYYY-MM' 다음 달. 12월은 다음 해 1월 */
const nextMonth = (month: string) => {
  const [year, value] = month.split('-').map(Number) as [number, number];
  return new Date(Date.UTC(year, value, 1)).toISOString().slice(0, 7);
};

/** 개강한 달부터 이번 달(종료 기수는 수료한 달)까지. 수업이 없는 달은 null */
const toMonthlyAttendance = (
  cohort: CohortRecord,
  { pastClasses, students }: CohortAttendance,
  now: Date,
) => {
  const last = toMonth(cohort.status === 'ENDED' ? cohort.endDate : now);
  const classMonths = pastClasses.map((item) => toMonth(item.startAt));
  const active = students.filter((student) => student.status !== 'DROPPED');
  const months: { month: string; rate: number | null }[] = [];
  for (let month = toMonth(cohort.startDate); month <= last; month = nextMonth(month)) {
    const rates = active.map(
      ({ statuses }) =>
        summarizeAttendance(statuses.filter((_, index) => classMonths[index] === month))
          .attendanceRate,
    );
    months.push({ month, rate: averageAttendanceRate(rates) });
  }
  return months;
};

/** 이 기수의 일정과 전체 일정만. 관리자 연차·병가는 뺀다 (19번) */
const getCohortWeek = async (cohortId: string, now: Date) => {
  const { items } = await getWeekBlock(now);
  return items.filter(
    (item) => item.type !== 'LEAVE' && (item.cohortId === null || item.cohortId === cohortId),
  );
};

/** GET /api/cohorts/[id]/monitor (19번). 상태에 해당하지 않는 항목은 null */
export const getCohortMonitor = async (
  id: string,
  role: AdminContext['role'],
): Promise<CohortMonitorDetail> => {
  const cohort = await findCohort(id);
  const now = new Date();
  const [settings, canViewApplications, attendance, today, week] = await Promise.all([
    getOperationSettings(),
    canAccess(role, 'APPLICATIONS'),
    loadAttendance([cohort], now),
    cohort.status === 'IN_PROGRESS' ? buildTodayCohorts([cohort], now) : null,
    cohort.status === 'ENDED' ? null : getCohortWeek(String(cohort._id), now),
  ]);
  const [monitor] = await buildMonitors([cohort], attendance, {
    canViewApplications,
    settings,
    now,
  });
  return {
    ...monitor!,
    today: today?.[0] ?? null,
    week,
    monthlyAttendance:
      cohort.status === 'RECRUITING'
        ? null
        : toMonthlyAttendance(cohort, attendance.get(String(cohort._id))!, now),
    criteria: settings,
  };
};
