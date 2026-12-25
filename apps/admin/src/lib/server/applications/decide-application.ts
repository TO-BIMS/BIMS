import 'server-only';

import { randomBytes } from 'node:crypto';

import { ApiError, apiErrors } from '@repo/api';
import { Application, Cohort, connectDB, Course, InviteCode, Student } from '@repo/db';
import { INVITE_CODE_EXPIRE_DAYS } from '@repo/db/constants';
import type { ClientSession } from 'mongodb';

import { notify } from '@/lib/email';
import { deleteObject } from '@/lib/storage';

import { findApplication, toDetail, type ApplicationRecord } from './applications';

const DAY_MS = 24 * 60 * 60 * 1000;
const OPEN_STATUSES = ['SUBMITTED', 'REVIEWING'] as const;
// SPEC: 05 PM 결정(2026-12-17) 포트폴리오 R2 삭제 실패 기록 문구
const DELETE_ERROR = '파일 삭제에 실패했습니다.';

const alreadyDecided = () => new ApiError(409, 'ALREADY_DECIDED', '이미 처리된 신청입니다.');

/** 승인·불합격·검토 시작 감사 로그와 메일에 쓰는 기수 이름·과정 코드 */
const findCohortInfo = async (cohortId: ApplicationRecord['cohortId']) => {
  const cohort = await Cohort.findById(cohortId, { name: 1, number: 1, courseId: 1 }).lean();
  const course = await Course.findById(cohort!.courseId, { code: 1 }).lean();
  return { name: cohort!.name, ref: { courseCode: course!.code, number: cohort!.number } };
};

/** 검토 시작: 메일 없음 (05번, 2026-12-15) */
export const reviewApplication = async (id: string, adminId: string) => {
  const doc = await findApplication(id);
  if (doc.status === 'REVIEWING') {
    throw new ApiError(409, 'ALREADY_REVIEWING', '이미 검토 중인 신청입니다.');
  }
  if (doc.status !== 'SUBMITTED') throw alreadyDecided();
  const updated = await Application.findOneAndUpdate(
    { _id: id, status: 'SUBMITTED' },
    { $set: { status: 'REVIEWING', reviewedBy: adminId, reviewedAt: new Date() } },
    { new: true },
  ).lean<ApplicationRecord>();
  // 그사이 다른 관리자가 검토를 시작했거나 처리했다
  if (!updated) throw alreadyDecided();
  return toDetail(updated);
};

/** 처리 후 포트폴리오 삭제. 실패해도 처리는 유지하고 기록만 남긴다 (12번). 지웠으면 true */
const removePortfolio = async (doc: ApplicationRecord) => {
  if (!doc.portfolio) return false;
  const deleted = await deleteObject(doc.portfolio.key);
  await Application.updateOne(
    { _id: doc._id },
    deleted
      ? { $set: { 'portfolio.deletedAt': new Date() }, $unset: { 'portfolio.deleteError': '' } }
      : { $set: { 'portfolio.deleteError': DELETE_ERROR } },
  );
  return deleted;
};

/** 처리 직후 자동 삭제에 실패한 포트폴리오를 다시 지운다. 또 실패해도 오류가 아니다 (05번, 2026-12-26) */
export const retryPortfolioDelete = async (id: string) => {
  const doc = await findApplication(id);
  if (!doc.portfolio) throw apiErrors.notFound();
  // 심사 중인 파일은 지우면 안 된다
  if (!doc.decidedAt) {
    throw new ApiError(409, 'NOT_DECIDED', '아직 처리되지 않은 신청입니다.');
  }
  if (doc.portfolio.deletedAt) return { data: await toDetail(doc), deleted: false };
  const deleted = await removePortfolio(doc);
  return { data: await toDetail(await findApplication(id)), deleted };
};

/** 결정 상태로 바꾼다. 접수·검토 중이 아니면 409 */
const decide = async (id: string, set: Record<string, unknown>, session?: ClientSession) => {
  const result = await Application.updateOne(
    { _id: id, status: { $in: OPEN_STATUSES } },
    { $set: set },
    { session },
  );
  if (result.modifiedCount === 0) throw alreadyDecided();
};

/** 승인: 수강생 + 초대 코드 + 신청 상태를 한 트랜잭션으로 (05번 MUST) */
export const acceptApplication = async (id: string, adminId: string) => {
  const baseUrl = process.env.APP_BASE_URL;
  // SPEC: 05 PM 결정(2026-12-17) APP_BASE_URL이 없으면(Preview) 아무것도 바꾸지 않고 500
  if (!baseUrl) throw new Error('APP_BASE_URL is not set');
  const doc = await findApplication(id);
  if (!OPEN_STATUSES.some((status) => status === doc.status)) throw alreadyDecided();

  const mongoose = await connectDB();
  const now = new Date();
  const code = randomBytes(18).toString('base64url');
  const expiresAt = new Date(now.getTime() + INVITE_CODE_EXPIRE_DAYS * DAY_MS);
  const studentId = new mongoose.Types.ObjectId();
  await mongoose.connection.transaction(async (session) => {
    await Student.create(
      [
        {
          _id: studentId,
          cohortId: doc.cohortId,
          applicationId: doc._id,
          name: doc.name,
          email: doc.email,
        },
      ],
      { session },
    );
    await InviteCode.create([{ code, studentId, cohortId: doc.cohortId, expiresAt }], { session });
    await decide(
      id,
      { status: 'ACCEPTED', decidedBy: adminId, decidedAt: now, studentId },
      session,
    );
  });

  await removePortfolio(doc);
  const cohort = await findCohortInfo(doc.cohortId);
  const email = await notify.accepted({
    to: doc.email,
    name: doc.name,
    cohort: cohort.ref,
    inviteUrl: `${baseUrl}/invite/${code}`,
    expiresAt,
  });
  // 메일이 가지 않았으면 60초를 기다리지 않고 재발송할 수 있게 한다 (07번)
  if (email !== 'SENT') {
    await InviteCode.updateOne({ code }, { $set: { emailFailedAt: new Date() } });
  }
  return { studentId: String(studentId), email, cohortName: cohort.name };
};

/** 불합격 확정 → 포트폴리오 삭제 → 불합격 메일 */
export const rejectApplication = async (id: string, adminId: string) => {
  const doc = await findApplication(id);
  await decide(id, { status: 'REJECTED', decidedBy: adminId, decidedAt: new Date() });
  await removePortfolio(doc);
  const cohort = await findCohortInfo(doc.cohortId);
  const email = await notify.rejected({ to: doc.email, name: doc.name, cohort: cohort.ref });
  return { email, cohortName: cohort.name };
};
