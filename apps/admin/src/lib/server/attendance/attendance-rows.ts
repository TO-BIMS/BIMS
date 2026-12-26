import 'server-only';

import { apiErrors } from '@repo/api';
import { Attendance, Cohort, Schedule, type AttendanceDoc } from '@repo/db';
import type { Types } from 'mongoose';

import type { AttendanceRow } from '@/lib/schema/attendance';
import { computeFinalStatus } from '@/lib/utils/attendance';

export type ClassSchedule = {
  _id: Types.ObjectId;
  cohortId: Types.ObjectId;
  title: string;
  startAt: Date;
  endAt: Date;
  canceledAt?: Date | null;
};
export type RowStudent = { _id: Types.ObjectId; name: string };
export type AttendanceRecord = AttendanceDoc & { _id: Types.ObjectId; updatedAt: Date };

const toIso = (date?: Date | null) => (date ? date.toISOString() : null);

/** 수업(CLASS) 일정. 없거나 수업이 아니면 404 */
export const findClassSchedule = async (scheduleId: string) => {
  const schedule = await Schedule.findOne(
    { _id: scheduleId, type: 'CLASS' },
    { cohortId: 1, title: 1, startAt: 1, endAt: 1, canceledAt: 1 },
  ).lean<ClassSchedule>();
  if (!schedule) {
    throw apiErrors.notFound();
  }
  return schedule;
};

export const findCohortName = async (cohortId: Types.ObjectId) =>
  (await Cohort.findById(cohortId, { name: 1 }).lean())?.name ?? '';

/** 08번 `AttendanceRow`. finalStatus는 저장값이 아니라 지금 시각으로 계산한다 */
export const toRow = (
  student: RowStudent,
  record: AttendanceRecord | null,
  schedule: ClassSchedule,
  now: Date,
): AttendanceRow => ({
  studentId: String(student._id),
  studentName: student.name,
  attendanceId: record ? String(record._id) : null,
  checkInAt: toIso(record?.checkInAt),
  entryResult: record?.entryResult ?? null,
  checkOutAt: toIso(record?.checkOutAt),
  exitResult: record?.exitResult ?? null,
  finalStatus: computeFinalStatus(record, schedule, now),
  source: record?.source ?? null,
  updatedAt: toIso(record?.updatedAt),
});

/** 일정들의 출결을 `<scheduleId>:<studentId>`로 찾을 수 있게 */
export const findRecords = async (scheduleIds: Types.ObjectId[]) => {
  const records = await Attendance.find({ scheduleId: { $in: scheduleIds } }).lean<
    AttendanceRecord[]
  >();
  return new Map(records.map((record) => [`${record.scheduleId}:${record.studentId}`, record]));
};
