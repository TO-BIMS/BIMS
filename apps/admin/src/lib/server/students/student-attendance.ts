import 'server-only';

import { buildPageMeta } from '@repo/api';
import { Attendance, Schedule } from '@repo/db';
import type { AttendanceFinalStatus } from '@repo/db/constants';
import { kstDateToUtc, utcToKstDate } from '@repo/utils';

import type { StudentAttendance, StudentAttendanceRecord } from '@/lib/schema/students';
import { findAdminNames } from '@/lib/server/admin-users';
import type { AttendanceRecord, ClassSchedule } from '@/lib/server/attendance';
import { calcAttendanceRate, computeFinalStatus } from '@/lib/utils/attendance';

import { findStudent } from './students';

const DAY_MS = 24 * 60 * 60 * 1000;
const toIso = (date?: Date | null) => (date ? date.toISOString() : null);

/** 출결 요약: 어제까지의 수업만. 미확인은 결석과 따로 세고 출석률에서는 결석으로 계산 (14번) */
const summarize = (statuses: (AttendanceFinalStatus | null)[]) => {
  const counts = { present: 0, late: 0, earlyLeave: 0, absent: 0, excused: 0, unconfirmed: 0 };
  for (const status of statuses) {
    if (status === 'PRESENT') counts.present += 1;
    if (status === 'LATE') counts.late += 1;
    if (status === 'EARLY_LEAVE') counts.earlyLeave += 1;
    if (status === 'ABSENT') counts.absent += 1;
    if (status === 'EXCUSED') counts.excused += 1;
    if (status === 'UNCONFIRMED') counts.unconfirmed += 1;
  }
  const classDays = statuses.length;
  return { attendanceRate: calcAttendanceRate({ classDays, ...counts }), classDays, ...counts };
};

/** GET /api/students/[id]/attendance (07번). 휴강 제외, 이미 시작한 수업, 최근순 */
export const getStudentAttendance = async (
  id: string,
  { page, limit }: { page: number; limit: number },
): Promise<StudentAttendance> => {
  const student = await findStudent(id);
  const now = new Date();
  const todayStart = kstDateToUtc(utcToKstDate(now));
  // SPEC: 07 PM 결정(2026-12-17) 하차한 수강생은 하차한 날(KST)의 수업까지
  const dropped = student.status === 'DROPPED' && student.drop;
  const dropDayEnd = dropped
    ? kstDateToUtc(utcToKstDate(student.drop!.droppedAt)).getTime() + DAY_MS - 1
    : Infinity;
  const until = new Date(Math.min(now.getTime(), dropDayEnd));

  const schedules = await Schedule.find(
    { cohortId: student.cohortId, type: 'CLASS', canceledAt: null, startAt: { $lte: until } },
    { title: 1, startAt: 1, endAt: 1 },
  )
    .sort({ startAt: -1, _id: -1 })
    .lean<ClassSchedule[]>();
  const records = await Attendance.find({
    studentId: student._id,
    scheduleId: { $in: schedules.map((schedule) => schedule._id) },
  }).lean<AttendanceRecord[]>();
  const recordOf = new Map(records.map((record) => [String(record.scheduleId), record]));
  const statusOf = (schedule: ClassSchedule) =>
    computeFinalStatus(recordOf.get(String(schedule._id)) ?? null, schedule, now);

  const pageSchedules = schedules.slice((page - 1) * limit, page * limit);
  const pageRecords = pageSchedules.map((schedule) => recordOf.get(String(schedule._id)));
  const adminNames = await findAdminNames(
    pageRecords.flatMap((record) => record?.history.map((entry) => entry.by) ?? []),
  );

  const toRecord = (schedule: ClassSchedule): StudentAttendanceRecord => {
    const record = recordOf.get(String(schedule._id));
    // 관리자가 사유를 적은 최종 결과 수정만 코멘트로 (07번)
    const comments = (record?.history ?? [])
      .filter((entry) => entry.field === 'finalStatus' && entry.reason)
      .reverse()
      .map((entry) => ({
        from: (entry.from ?? null) as AttendanceFinalStatus | null,
        to: entry.to as AttendanceFinalStatus,
        reason: entry.reason!,
        by: { id: String(entry.by), name: adminNames.get(String(entry.by))! },
        at: entry.at.toISOString(),
      }));
    return {
      scheduleId: String(schedule._id),
      title: schedule.title,
      startAt: schedule.startAt.toISOString(),
      endAt: schedule.endAt.toISOString(),
      checkInAt: toIso(record?.checkInAt),
      entryResult: record?.entryResult ?? null,
      checkOutAt: toIso(record?.checkOutAt),
      exitResult: record?.exitResult ?? null,
      finalStatus: statusOf(schedule),
      source: record?.source ?? null,
      comments,
    };
  };

  return {
    // 기수 상세(19번)와 같은 기간: 개강일부터 어제까지
    summary: dropped
      ? null
      : summarize(schedules.filter((schedule) => schedule.startAt < todayStart).map(statusOf)),
    records: {
      data: pageSchedules.map(toRecord),
      page: buildPageMeta({ page, limit, total: schedules.length }),
    },
  };
};
