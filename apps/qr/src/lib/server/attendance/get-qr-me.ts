import 'server-only';

import { Attendance, Cohort, connectDB, Student } from '@repo/db';

import type { QrMe } from '@/lib/schema/attendance';

import { findQrToken, findTodayClass } from './today-class';

const toIso = (date?: Date | null) => (date ? date.toISOString() : null);

/** GET /api/qr/me (08번). qrBaseUrl은 `${QR_BASE_URL}` 또는 요청 주소 */
export const getQrMe = async (userId: string, qrBaseUrl: string): Promise<QrMe> => {
  const now = new Date();
  await connectDB();
  const students = await Student.find(
    { userId, status: { $ne: 'DROPPED' } },
    { cohortId: 1 },
  ).lean();
  if (students.length === 0) {
    return { state: 'NOT_STUDENT', serverTime: now.toISOString(), cohorts: [] };
  }
  const cohorts = await Promise.all(
    students.map(async (student) => {
      const [cohort, token, today] = await Promise.all([
        Cohort.findById(student.cohortId, { name: 1 }).lean(),
        findQrToken(student.cohortId),
        findTodayClass(student.cohortId, now),
      ]);
      const attendance = today
        ? await Attendance.findOne({ scheduleId: today._id, studentId: student._id }).lean()
        : null;
      return {
        cohortId: String(student.cohortId),
        cohortName: cohort?.name ?? '',
        qrPayload: `${qrBaseUrl}/?t=${token}`,
        today: today && {
          scheduleId: String(today._id),
          title: today.title,
          startAt: today.startAt.toISOString(),
          endAt: today.endAt.toISOString(),
        },
        myAttendance: attendance && {
          checkInAt: toIso(attendance.checkInAt),
          entryResult: attendance.entryResult ?? null,
          checkOutAt: toIso(attendance.checkOutAt),
          exitResult: attendance.exitResult ?? null,
        },
      };
    }),
  );
  return { state: 'ACTIVE', serverTime: now.toISOString(), cohorts };
};
