import 'server-only';

import { ApiError, apiErrors } from '@repo/api';
import { Attendance, connectDB, Student } from '@repo/db';

import type { AttendanceRow, UpdateAttendanceRequest } from '@/lib/schema/attendance';
import { computeFinalStatus } from '@/lib/utils/attendance';

import { findClassSchedule, toRow, type AttendanceRecord } from './attendance-rows';

/** PUT /api/attendances (08번): 기록이 없으면 만들고 있으면 고친다. 입실·퇴실 시각은 그대로 */
export const updateAttendance = async (
  body: UpdateAttendanceRequest,
  adminId: string,
): Promise<AttendanceRow> => {
  const now = new Date();
  await connectDB();
  const schedule = await findClassSchedule(body.scheduleId);
  // SPEC: 08 휴강·수업이 아닌 일정, 그 기수 수강생이 아니면 404 공통 문구 (2026-12-17)
  if (schedule.canceledAt) {
    throw apiErrors.notFound();
  }
  const student = await Student.findOne(
    { _id: body.studentId, cohortId: schedule.cohortId },
    { name: 1, status: 1 },
  ).lean();
  if (!student) {
    throw apiErrors.notFound();
  }
  if (now < schedule.startAt) {
    throw new ApiError(409, 'CLASS_NOT_STARTED', '아직 시작하지 않은 수업입니다.');
  }
  if (student.status === 'DROPPED') {
    throw new ApiError(409, 'STUDENT_DROPPED', '하차한 수강생입니다.');
  }
  const key = { scheduleId: schedule._id, studentId: student._id };
  const before = await Attendance.findOne(key).lean<AttendanceRecord>();
  const record = await Attendance.findOneAndUpdate(
    key,
    {
      $set: { finalStatus: body.finalStatus, source: 'ADMIN' },
      $setOnInsert: { cohortId: schedule.cohortId },
      // 07번 수강생 상세의 코멘트(변경 전 → 후, 사유)로 보인다
      $push: {
        history: {
          field: 'finalStatus',
          from: computeFinalStatus(before, schedule, now),
          to: body.finalStatus,
          by: adminId,
          at: now,
          reason: body.reason,
        },
      },
    },
    { upsert: true, new: true },
  ).lean<AttendanceRecord>();
  return toRow(student, record, schedule, now);
};
