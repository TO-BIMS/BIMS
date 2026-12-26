import 'server-only';

import { buildPageMeta } from '@repo/api';
import { Attendance, Schedule } from '@repo/db';
import type { AttendanceFinalStatus } from '@repo/db/constants';
import { kstDateToUtc, utcToKstDate } from '@repo/utils';

import type { StudentAttendance, StudentAttendanceRecord } from '@/lib/schema/students';
import { findAdminNames } from '@/lib/server/admin-users';
import type { AttendanceRecord, ClassSchedule } from '@/lib/server/attendance';
import {
  computeFinalStatus,
  isBeforeDrop,
  isPreStartDrop,
  summarizeAttendance,
} from '@/lib/utils/attendance';

import { findStudent } from './students';

const toIso = (date?: Date | null) => (date ? date.toISOString() : null);

/** GET /api/students/[id]/attendance (07번). 휴강 제외, 이미 시작한 수업, 최근순. 하차한 수강생은 하차 전에 시작한 수업까지 */
export const getStudentAttendance = async (
  id: string,
  { page, limit }: { page: number; limit: number },
): Promise<StudentAttendance> => {
  const student = await findStudent(id);
  const now = new Date();
  const todayStart = kstDateToUtc(utcToKstDate(now));

  const started = await Schedule.find(
    { cohortId: student.cohortId, type: 'CLASS', canceledAt: null, startAt: { $lte: now } },
    { title: 1, startAt: 1, endAt: 1 },
  )
    .sort({ startAt: -1, _id: -1 })
    .lean<ClassSchedule[]>();
  const schedules = started.filter((item) => isBeforeDrop(student, item.startAt));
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
    summary: isPreStartDrop(student)
      ? null
      : summarizeAttendance(
          schedules.filter((schedule) => schedule.startAt < todayStart).map(statusOf),
        ),
    records: {
      data: pageSchedules.map(toRecord),
      page: buildPageMeta({ page, limit, total: schedules.length }),
    },
  };
};
