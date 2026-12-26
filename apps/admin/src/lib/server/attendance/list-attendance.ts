import 'server-only';

import { apiErrors } from '@repo/api';
import { Cohort, connectDB, Schedule, Student } from '@repo/db';
import { kstDateToUtc, utcToKstDate } from '@repo/utils';

import type {
  AttendanceOptions,
  ScheduleAttendance,
  UnconfirmedItem,
} from '@/lib/schema/attendance';
import { computeFinalStatus } from '@/lib/utils/attendance';

import {
  findClassSchedule,
  findCohortName,
  findRecords,
  toRow,
  type ClassSchedule,
  type RowStudent,
} from './attendance-rows';

const DAY_MS = 24 * 60 * 60 * 1000;

const findActiveStudents = (cohortIds: string[]) =>
  Student.find(
    { cohortId: { $in: cohortIds }, status: { $ne: 'DROPPED' } },
    { name: 1, cohortId: 1 },
  )
    .sort({ name: 1 })
    .lean<(RowStudent & { cohortId: ClassSchedule['cohortId'] })[]>();

/** GET /api/attendances/options: 그 기수의 그날(기본 오늘, KST) 수업, 휴강 포함 */
export const getAttendanceOptions = async (
  cohortId: string,
  date?: string,
): Promise<AttendanceOptions> => {
  await connectDB();
  if (!(await Cohort.exists({ _id: cohortId }))) {
    throw apiErrors.notFound();
  }
  const dayStart = kstDateToUtc(date ?? utcToKstDate(new Date()));
  const schedules = await Schedule.find({
    cohortId,
    type: 'CLASS',
    startAt: { $gte: dayStart, $lt: new Date(dayStart.getTime() + DAY_MS) },
  })
    .sort({ startAt: 1 })
    .lean<ClassSchedule[]>();
  return {
    schedules: schedules.map((schedule) => ({
      id: String(schedule._id),
      title: schedule.title,
      startAt: schedule.startAt.toISOString(),
      endAt: schedule.endAt.toISOString(),
      canceledAt: schedule.canceledAt ? schedule.canceledAt.toISOString() : null,
    })),
  };
};

/** GET /api/attendances?scheduleId=: DROP을 뺀 수강생 전원(이름순)과 기록을 합친다. 지난 날짜도 같다 */
export const getScheduleAttendance = async (scheduleId: string): Promise<ScheduleAttendance> => {
  const now = new Date();
  await connectDB();
  const schedule = await findClassSchedule(scheduleId);
  const [cohortName, students, records] = await Promise.all([
    findCohortName(schedule.cohortId),
    findActiveStudents([String(schedule.cohortId)]),
    findRecords([schedule._id]),
  ]);
  return {
    schedule: {
      id: String(schedule._id),
      cohortId: String(schedule.cohortId),
      cohortName,
      title: schedule.title,
      startAt: schedule.startAt.toISOString(),
      endAt: schedule.endAt.toISOString(),
      canceledAt: schedule.canceledAt ? schedule.canceledAt.toISOString() : null,
    },
    rows: students.map((student) =>
      toRow(student, records.get(`${schedule._id}:${student._id}`) ?? null, schedule, now),
    ),
    serverTime: now.toISOString(),
  };
};

/** GET /api/attendances/unconfirmed: 끝난 수업(휴강 제외) 전부에서 미확인만, 날짜 내림차순 (08번 2026-12-17) */
export const listUnconfirmed = async (cohortId?: string): Promise<UnconfirmedItem[]> => {
  const now = new Date();
  await connectDB();
  const schedules = await Schedule.find({
    ...(cohortId ? { cohortId } : { cohortId: { $ne: null } }),
    type: 'CLASS',
    canceledAt: null,
    endAt: { $lte: now },
  })
    .sort({ startAt: -1 })
    .lean<ClassSchedule[]>();
  const cohortIds = [...new Set(schedules.map((schedule) => String(schedule.cohortId)))];
  const [cohorts, students, records] = await Promise.all([
    Cohort.find({ _id: { $in: cohortIds } }, { name: 1 }).lean(),
    findActiveStudents(cohortIds),
    findRecords(schedules.map((schedule) => schedule._id)),
  ]);
  const cohortNames = new Map(cohorts.map((cohort) => [String(cohort._id), cohort.name]));
  const items: UnconfirmedItem[] = [];
  for (const schedule of schedules) {
    for (const student of students) {
      if (String(student.cohortId) !== String(schedule.cohortId)) continue;
      const record = records.get(`${schedule._id}:${student._id}`) ?? null;
      if (computeFinalStatus(record, schedule, now) !== 'UNCONFIRMED') continue;
      items.push({
        attendanceId: record ? String(record._id) : null,
        studentId: String(student._id),
        studentName: student.name,
        cohortId: String(schedule.cohortId),
        cohortName: cohortNames.get(String(schedule.cohortId)) ?? '',
        scheduleId: String(schedule._id),
        date: utcToKstDate(schedule.startAt),
        startAt: schedule.startAt.toISOString(),
        reason: record?.checkInAt ? 'NO_CHECK_OUT' : 'NO_CHECK_IN',
      });
    }
  }
  return items;
};
