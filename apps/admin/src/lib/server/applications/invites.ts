import 'server-only';

import { randomBytes } from 'node:crypto';

import { ApiError, apiErrors } from '@repo/api';
import { Application, Cohort, connectDB, Course, InviteCode, type InviteCodeDoc } from '@repo/db';
import { INVITE_CODE_EXPIRE_DAYS } from '@repo/db/constants';
import type { InviteState } from '@repo/db/schemas';

import { notify } from '@/lib/email';
import type { InviteSummary } from '@/lib/schema/invites';

import type { ApplicationRecord } from './applications';

const DAY_MS = 24 * 60 * 60 * 1000;
// SPEC: 07 PM 결정(2026-12-25) 가장 최근 코드가 만들어진 지 60초 안에는 다시 보내지 않는다. 메일이 가지 않은 코드는 제외(2026-12-26)
const INVITE_RESEND_INTERVAL_MS = 60 * 1000;

type CohortInfo = { name: string; ref: { courseCode: string; number: number } };

export const notPending = () => new ApiError(409, 'NOT_PENDING', '확정 대기 중인 신청이 아닙니다.');

/** 감사 로그와 메일에 쓰는 기수 이름·과정 코드 */
export const findCohortInfo = async (
  cohortId: ApplicationRecord['cohortId'],
): Promise<CohortInfo> => {
  const cohort = await Cohort.findById(cohortId, { name: 1, number: 1, courseId: 1 }).lean();
  const course = await Course.findById(cohort!.courseId, { code: 1 }).lean();
  return { name: cohort!.name, ref: { courseCode: course!.code, number: cohort!.number } };
};

/** 06번 상태 판정 순서: 사용됨 > 무효 > 만료 > 유효 */
const toInviteState = (invite: InviteCodeDoc, now: Date): InviteState => {
  if (invite.usedAt) return 'USED';
  if (invite.revokedAt) return 'REVOKED';
  if (invite.expiresAt < now) return 'EXPIRED';
  return 'VALID';
};

/** 신청별 가장 최근 초대 코드 (06번 `InviteSummary`). 코드 문자열은 내보내지 않는다 */
export const findInviteSummaries = async (applicationIds: ApplicationRecord['_id'][]) => {
  const invites = await InviteCode.find({ applicationId: { $in: applicationIds } })
    .sort({ createdAt: -1, _id: -1 })
    .lean<InviteCodeDoc[]>();
  const now = new Date();
  const latest = new Map<string, InviteSummary>();
  for (const invite of invites) {
    const key = String(invite.applicationId);
    if (latest.has(key)) continue;
    latest.set(key, {
      state: toInviteState(invite, now),
      expiresAt: invite.expiresAt.toISOString(),
      emailFailed: Boolean(invite.emailFailedAt),
    });
  }
  return latest;
};

/** 쓰이지 않고 만료된 초대의 만료 시각. 만료 전에 무효가 됐거나 수강 확정 뒤에 만료된 코드는 뺀다 */
// SPEC: 05 신청 상세의 처리 이력 (2026-12-27 PM 결정)
export const findInviteExpiredAts = async ({ _id, confirmedAt }: ApplicationRecord) => {
  const invites = await InviteCode.find(
    { applicationId: _id },
    { usedAt: 1, revokedAt: 1, expiresAt: 1 },
  )
    .sort({ expiresAt: 1 })
    .lean<InviteCodeDoc[]>();
  const now = new Date();
  return invites
    .filter(
      ({ usedAt, revokedAt, expiresAt }) =>
        !usedAt &&
        expiresAt < now &&
        (!revokedAt || expiresAt < revokedAt) &&
        (!confirmedAt || expiresAt < confirmedAt),
    )
    .map((invite) => invite.expiresAt.toISOString());
};

/** 새 초대 코드와 링크. DB에는 아직 저장하지 않는다 */
export const newInvite = () => {
  const baseUrl = process.env.APP_BASE_URL;
  // SPEC: 05·07 PM 결정(2026-12-17) APP_BASE_URL이 없으면(Preview) 아무것도 바꾸지 않고 500
  if (!baseUrl) throw new Error('APP_BASE_URL is not set');
  const code = randomBytes(18).toString('base64url');
  const expiresAt = new Date(Date.now() + INVITE_CODE_EXPIRE_DAYS * DAY_MS);
  return { code, expiresAt, url: `${baseUrl}/invite/${code}` };
};

/** 합격·재발송 메일. 가지 않았으면 60초를 기다리지 않고 재발송할 수 있게 코드에 기록한다 (07번) */
export const sendInviteMail = async (
  invite: ReturnType<typeof newInvite>,
  to: { name: string; email: string },
  cohort: CohortInfo,
) => {
  const email = await notify.accepted({
    to: to.email,
    name: to.name,
    cohort: cohort.ref,
    inviteUrl: invite.url,
    expiresAt: invite.expiresAt,
  });
  if (email !== 'SENT') {
    await InviteCode.updateOne({ code: invite.code }, { $set: { emailFailedAt: new Date() } });
  }
  return email;
};

const assertResendable = (latest: { createdAt: Date; emailFailedAt?: Date | null } | null) => {
  if (!latest || latest.emailFailedAt) return;
  const waitMs = latest.createdAt.getTime() + INVITE_RESEND_INTERVAL_MS - Date.now();
  if (waitMs <= 0) return;
  throw apiErrors.rateLimited(
    Math.ceil(waitMs / 1000),
    '방금 초대 메일을 보냈습니다. 잠시 후 다시 시도해 주세요.',
  );
};

/**
 * 초대 재발송: 60초 제한 확인, 이전 코드 무효, 새 코드를 한 트랜잭션으로, 그 뒤 메일 (05·06·07번).
 * 확정 대기 신청과 연결이 끊긴 수강생이 함께 쓴다. to는 신청 또는 수강생의 이름과 이메일
 */
export const reissueInvite = async (
  application: ApplicationRecord,
  to: { name: string; email: string },
) => {
  const invite = newInvite();
  const { code, expiresAt } = invite;
  const applicationId = application._id;
  const now = new Date();
  const mongoose = await connectDB();
  await mongoose.connection.transaction(async (session) => {
    // 재발송·합격 취소·수강 확정이 같은 신청을 고쳐 부딪치게 한다. 진 쪽은 다시 실행되어 바뀐 상태를 본다
    const touched = await Application.updateOne(
      { _id: applicationId, status: application.status },
      { $set: { updatedAt: now } },
      { session },
    );
    if (touched.matchedCount === 0) throw notPending();
    const latest = await InviteCode.findOne({ applicationId }, { createdAt: 1, emailFailedAt: 1 })
      .sort({ createdAt: -1 })
      .session(session)
      .lean();
    assertResendable(latest);
    await InviteCode.updateMany(
      { applicationId, usedAt: null, revokedAt: null },
      { $set: { revokedAt: now } },
      { session },
    );
    await InviteCode.create([{ code, applicationId, cohortId: application.cohortId, expiresAt }], {
      session,
    });
  });

  const cohort = await findCohortInfo(application.cohortId);
  const email = await sendInviteMail(invite, to, cohort);
  return { data: { inviteExpiresAt: expiresAt.toISOString(), email }, cohortName: cohort.name };
};
