import 'server-only';

import { ApiError, apiErrors } from '@repo/api';
import { Application, connectDB, InviteCode } from '@repo/db';
import type { ClientSession } from 'mongodb';

import { notify } from '@/lib/email';
import type { CancelAcceptanceRequest } from '@/lib/schema/applications';
import { deleteObject } from '@/lib/storage';

import { findApplication, toDetail, type ApplicationRecord } from './applications';
import { findCohortInfo, newInvite, notPending, reissueInvite, sendInviteMail } from './invites';

const OPEN_STATUSES = ['SUBMITTED', 'REVIEWING'] as const;
// SPEC: 05 PM 결정(2026-12-17) 포트폴리오 R2 삭제 실패 기록 문구
const DELETE_ERROR = '파일 삭제에 실패했습니다.';

const alreadyDecided = () => new ApiError(409, 'ALREADY_DECIDED', '이미 처리된 신청입니다.');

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

/** 승인: 확정 대기로 바꾸고 초대 코드를 만든다. 수강생은 학생이 수강을 확정할 때 생긴다 (05번 MUST) */
// SPEC: 05 PM 결정(2026-12-26) 승인할 때 수강생을 만들지 않는다
export const acceptApplication = async (id: string, adminId: string) => {
  const invite = newInvite();
  const { code, expiresAt } = invite;
  const doc = await findApplication(id);

  const mongoose = await connectDB();
  await mongoose.connection.transaction(async (session) => {
    await decide(id, { status: 'ACCEPTED', decidedBy: adminId, decidedAt: new Date() }, session);
    await InviteCode.create([{ code, applicationId: doc._id, cohortId: doc.cohortId, expiresAt }], {
      session,
    });
  });

  await removePortfolio(doc);
  const cohort = await findCohortInfo(doc.cohortId);
  return { email: await sendInviteMail(invite, doc, cohort), cohortName: cohort.name };
};

/** 확정 대기 신청의 초대 재발송. 코드가 만료됐어도 된다 */
export const resendInvite = async (id: string) => {
  const doc = await findApplication(id);
  if (doc.status !== 'ACCEPTED') throw notPending();
  return reissueInvite(doc, doc);
};

/** 합격 취소: 신청 상태와 쓰지 않은 초대 코드 무효를 한 트랜잭션으로, 그 뒤 메일 (05번) */
export const cancelAcceptance = async (
  id: string,
  { type, memo }: CancelAcceptanceRequest,
  adminId: string,
) => {
  const doc = await findApplication(id);
  const now = new Date();
  const mongoose = await connectDB();
  await mongoose.connection.transaction(async (session) => {
    // 학생의 수강 확정과 겹치면 먼저 저장된 쪽만 인정한다
    const result = await Application.updateOne(
      { _id: id, status: 'ACCEPTED' },
      {
        $set: {
          status: 'CANCELED',
          cancel: { type, ...(memo ? { memo } : {}), canceledBy: adminId, canceledAt: now },
        },
      },
      { session },
    );
    if (result.modifiedCount === 0) throw notPending();
    await InviteCode.updateMany(
      { applicationId: id, usedAt: null, revokedAt: null },
      { $set: { revokedAt: now } },
      { session },
    );
  });
  const cohort = await findCohortInfo(doc.cohortId);
  const email = await notify.acceptanceCanceled({
    to: doc.email,
    name: doc.name,
    cohort: cohort.ref,
  });
  return { email, cohortName: cohort.name };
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
