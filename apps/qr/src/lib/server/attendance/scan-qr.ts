import 'server-only';

import { ApiError, apiErrors } from '@repo/api';
import { Attendance, Cohort, CohortQr, connectDB, countRateLimit, Student } from '@repo/db';
import { evaluateRateLimit } from '@repo/utils';
import type { Types } from 'mongoose';

import { QR_SCAN_RATE_LIMIT } from '@/lib/constants';
import type { ScanResponse } from '@/lib/schema/attendance';
import { judgeScan } from '@/lib/utils/attendance';

import { findTodayClass, type TodayClass } from './today-class';

type ScanKey = { scheduleId: Types.ObjectId; cohortId: Types.ObjectId; studentId: Types.ObjectId };
type Saved = Pick<ScanResponse, 'result' | 'checkInAt' | 'entryResult'>;

const attendanceDone = () => new ApiError(409, 'ATTENDANCE_DONE', '오늘 출결이 이미 끝났습니다.');

const isDuplicateKey = (error: unknown) => (error as { code?: unknown }).code === 11000;

/** payload는 `${QR_BASE_URL}/?t=<token>` 전체. URL이 아니면 토큰 없음 */
const readToken = (payload: string) => {
  try {
    return new URL(payload).searchParams.get('t');
  } catch {
    return null;
  }
};

const checkRateLimit = async (userId: string, now: Date) => {
  const { windowMs } = QR_SCAN_RATE_LIMIT;
  const record = await countRateLimit(`QR_SCAN:${userId}`, windowMs, now);
  const decision = record && evaluateRateLimit(record, QR_SCAN_RATE_LIMIT, now);
  if (decision && decision.limited) {
    throw apiErrors.rateLimited(decision.retryAfterSec);
  }
};

/** 판정 후 조건부 저장. 동시에 다른 스캔이 먼저 저장했으면 null (08번 7) */
const recordScan = async (key: ScanKey, schedule: TodayClass, now: Date): Promise<Saved | null> => {
  const existing = await Attendance.findOne({
    scheduleId: key.scheduleId,
    studentId: key.studentId,
  }).lean();
  const judgement = judgeScan(existing, schedule, now);
  if (judgement.kind === 'DONE') {
    throw attendanceDone();
  }
  // 관리자 확정값(source: ADMIN)은 스캔이 바꾸지 않는다 (08번 2026-12-17)
  const keepAdmin = existing?.source === 'ADMIN';
  if (judgement.kind === 'ENTRY') {
    const entry = { checkInAt: now, entryResult: judgement.result };
    const status = keepAdmin ? {} : { finalStatus: judgement.result, source: 'QR' as const };
    if (!existing) {
      try {
        await Attendance.create({ ...key, ...entry, ...status });
      } catch (error) {
        if (isDuplicateKey(error)) return null;
        throw error;
      }
    } else {
      const saved = await Attendance.updateOne(
        { _id: existing._id, checkInAt: null },
        { $set: { ...entry, ...status } },
      );
      if (saved.modifiedCount === 0) return null;
    }
    return {
      result: judgement.result,
      checkInAt: now.toISOString(),
      entryResult: judgement.result,
    };
  }
  const entryResult = existing!.entryResult!;
  const finalStatus = judgement.result === 'EARLY_LEAVE' ? 'EARLY_LEAVE' : entryResult;
  const saved = await Attendance.updateOne(
    { _id: existing!._id, checkOutAt: null },
    {
      $set: {
        checkOutAt: now,
        exitResult: judgement.result,
        ...(keepAdmin ? {} : { finalStatus, source: 'QR' as const }),
      },
    },
  );
  if (saved.modifiedCount === 0) return null;
  return { result: judgement.result, checkInAt: existing!.checkInAt!.toISOString(), entryResult };
};

/** POST /api/qr/scan (08번). 판정은 서버가 받은 시각으로만 한다 */
export const scanQr = async (userId: string, payload: string): Promise<ScanResponse> => {
  const now = new Date();
  await connectDB();
  await checkRateLimit(userId, now);
  const token = readToken(payload);
  const qr = token ? await CohortQr.findOne({ token }).lean() : null;
  if (!qr) {
    throw new ApiError(410, 'INVALID_QR', '유효하지 않은 QR입니다.');
  }
  const student = await Student.findOne(
    { cohortId: qr.cohortId, userId, status: { $ne: 'DROPPED' } },
    { _id: 1 },
  ).lean();
  if (!student) {
    throw new ApiError(403, 'NOT_COHORT_STUDENT', '이 기수의 수강생이 아닙니다.');
  }
  const schedule = await findTodayClass(qr.cohortId, now);
  if (!schedule) {
    throw new ApiError(409, 'NO_CLASS_TODAY', '오늘은 수업이 없습니다.');
  }
  const key = { scheduleId: schedule._id, cohortId: qr.cohortId, studentId: student._id };
  // 동시 스캔에 밀리면 저장된 기록으로 한 번 더 판정한다(순서대로 스캔한 것과 같은 결과)
  const saved = (await recordScan(key, schedule, now)) ?? (await recordScan(key, schedule, now));
  if (!saved) {
    throw attendanceDone();
  }
  const cohort = await Cohort.findById(qr.cohortId, { name: 1 }).lean();
  return { cohortName: cohort?.name ?? '', at: now.toISOString(), ...saved };
};
