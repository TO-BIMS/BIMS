import 'server-only';

import { Attendance, Course, getCohortBadges, Schedule, Student, TeamProject } from '@repo/db';
import { getDistanceFromPeriod, kstDateToUtc, utcToKstDate } from '@repo/utils';

import type { TodayCohort } from '@/lib/schema/dashboard';
import type { AttendanceRecord, ClassSchedule } from '@/lib/server/attendance';
import type { CohortRecord } from '@/lib/server/cohorts';

const DAY_MS = 24 * 60 * 60 * 1000;

/** 오늘 화면용 결과. 관리자 확정값이 먼저이고, 결석 확정은 null(어디에도 세지 않음) */
const toTodayResult = (record: AttendanceRecord | undefined) => {
  if (record?.source === 'ADMIN') {
    if (record.finalStatus === 'ABSENT') return null;
    // SPEC: 15 PM 결정(2026-12-17) 조퇴 확정은 입실 결과로, 입실 기록이 없으면 출석으로 센다
    if (record.finalStatus === 'EARLY_LEAVE') return record.entryResult ?? 'PRESENT';
    return record.finalStatus === 'LATE' ? 'LATE' : 'PRESENT';
  }
  return record?.entryResult ?? 'UNCONFIRMED';
};

const toState = (schedule: ClassSchedule | undefined, now: Date): TodayCohort['state'] => {
  if (!schedule) return 'NO_CLASS';
  if (now < schedule.startAt) return 'BEFORE';
  return now < schedule.endAt ? 'IN_CLASS' : 'ENDED';
};

const countResults = (results: ReturnType<typeof toTodayResult>[], state: TodayCohort['state']) => {
  const countOf = (value: string) => results.filter((result) => result === value).length;
  const present = countOf('PRESENT');
  const started = state === 'IN_CLASS' || state === 'ENDED';
  return {
    present,
    late: countOf('LATE'),
    unconfirmed: countOf('UNCONFIRMED'),
    rate: started && results.length > 0 ? Math.round((present / results.length) * 100) : null,
  };
};

const loadToday = async (cohorts: CohortRecord[], now: Date) => {
  const cohortId = { $in: cohorts.map((cohort) => cohort._id) };
  const dayStart = kstDateToUtc(utcToKstDate(now));
  const startAt = { $gte: dayStart, $lt: new Date(dayStart.getTime() + DAY_MS) };
  const [courses, cohortBadges, classes, students, projects] = await Promise.all([
    Course.find({ _id: { $in: cohorts.map((cohort) => cohort.courseId) } }, { code: 1 }).lean(),
    getCohortBadges(cohorts.map((cohort) => cohort._id)),
    Schedule.find(
      { cohortId, type: 'CLASS', canceledAt: null, startAt },
      { cohortId: 1, startAt: 1, endAt: 1 },
    ).lean<ClassSchedule[]>(),
    Student.find({ cohortId, status: { $ne: 'DROPPED' } }, { cohortId: 1 }).lean(),
    TeamProject.find(
      { cohortId, startDate: { $lte: dayStart }, endDate: { $gte: dayStart } },
      { cohortId: 1 },
    ).lean(),
  ]);
  const records = await Attendance.find(
    { scheduleId: { $in: classes.map((item) => item._id) } },
    { history: 0 },
  ).lean<AttendanceRecord[]>();
  return { courses, cohortBadges, classes, students, projects, records };
};

/** 15번 `TodayCohort`. 기수 상세의 당일 출결과 대시보드의 금일 출결 요약이 함께 쓴다 */
export const buildTodayCohorts = async (
  cohorts: CohortRecord[],
  now: Date,
): Promise<TodayCohort[]> => {
  const { courses, cohortBadges, classes, students, projects, records } = await loadToday(
    cohorts,
    now,
  );
  const recordOf = new Map(
    records.map((record) => [`${record.scheduleId}:${record.studentId}`, record]),
  );

  return cohorts.map((cohort) => {
    const isOfCohort = (item: { cohortId: CohortRecord['_id'] }) =>
      String(item.cohortId) === String(cohort._id);
    const [schedule] = classes
      .filter(isOfCohort)
      .sort((a, b) => getDistanceFromPeriod(a, now) - getDistanceFromPeriod(b, now));
    const targets = students.filter(isOfCohort);
    const state = toState(schedule, now);
    const counts = schedule
      ? countResults(
          targets.map(({ _id }) => toTodayResult(recordOf.get(`${schedule._id}:${_id}`))),
          state,
        )
      : { present: 0, late: 0, unconfirmed: 0, rate: null };
    return {
      cohortId: String(cohort._id),
      cohortName: cohort.name,
      cohortBadge: cohortBadges.get(String(cohort._id))!,
      courseCode: courses.find(({ _id }) => String(_id) === String(cohort.courseId))!.code,
      state,
      isTeamProject: projects.some(isOfCohort),
      startAt: schedule?.startAt.toISOString() ?? null,
      endAt: schedule?.endAt.toISOString() ?? null,
      total: targets.length,
      ...counts,
    };
  });
};
