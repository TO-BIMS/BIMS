import 'server-only';

import { ApiError } from '@repo/api';
import {
  Application,
  Cohort,
  connectDB,
  getCohortBadges,
  InviteCode,
  Student,
  type ApplicationDoc,
  type InviteCodeDoc,
  type StudentDoc,
} from '@repo/db';
import { LEGAL_VERSIONS } from '@repo/db/constants';
import type { InviteState } from '@repo/db/schemas';

import type { MemberSession } from '@/lib/auth';
import type { InviteInfo, LinkInviteRequest } from '@/lib/schema/invites';
import { assertEmailCode } from '@/lib/server/email-verifications';

type Member = Pick<MemberSession['user'], 'id' | 'email' | 'emailVerified'>;
type ObjectId = InviteCodeDoc['applicationId'];
type InviteRecord = InviteCodeDoc & { _id: ObjectId };
type ApplicationRecord = Pick<
  ApplicationDoc,
  'cohortId' | 'name' | 'email' | 'status' | 'studentId'
> & { _id: ObjectId };
type StudentRecord = Pick<StudentDoc, 'status' | 'userId'> & { _id: ObjectId };
/** student는 수강을 확정한 신청에만 있다 */
type Invitation = {
  invite: InviteRecord;
  application: ApplicationRecord;
  student: StudentRecord | null;
};

const inviteError = (status: number, code: string, message: string) =>
  new ApiError(status, code, message);

/** 코드와 그 신청·수강생. 없으면 404 (06번, GET·POST 같은 문구) */
const findInvitation = async (code: string): Promise<Invitation> => {
  await connectDB();
  const invite = await InviteCode.findOne({ code }).lean<InviteRecord>();
  if (!invite) throw inviteError(404, 'NOT_FOUND', '존재하지 않는 초대 링크입니다.');
  const application = await Application.findById(invite.applicationId, {
    cohortId: 1,
    name: 1,
    email: 1,
    status: 1,
    studentId: 1,
  }).lean<ApplicationRecord>();
  const student = application!.studentId
    ? await Student.findById(application!.studentId, { status: 1, userId: 1 }).lean<StudentRecord>()
    : null;
  return { invite, application: application!, student };
};

/** 판정 순서: 사용됨 > 무효(재발급·합격 취소·DROP) > 만료 > 유효 */
const stateOf = ({ invite, application, student }: Invitation, now: Date): InviteState => {
  if (invite.usedAt) return 'USED';
  const isOpen = application.status === 'ACCEPTED' || application.status === 'CONFIRMED';
  if (invite.revokedAt || !isOpen || student?.status === 'DROPPED') return 'REVOKED';
  if (invite.expiresAt < now) return 'EXPIRED';
  return 'VALID';
};

/** 이 코드로 확정(또는 다시 연결)했고 지금도 연결돼 있는 본인. 연결 해제 후에는 false */
const isLinkedTo = ({ invite, student }: Invitation, userId?: string) =>
  Boolean(userId && String(invite.usedBy) === userId && String(student?.userId) === userId);

// SPEC: 06 PM 결정(2026-12-28) 인증한 가입 이메일이 신청 이메일과 같으면 다시 받지 않는다
const needsEmailCode = ({ application }: Invitation, user?: Member) =>
  !(user?.emailVerified && user.email === application.email);

const findCohortName = async (cohortId: ApplicationRecord['cohortId']) => {
  const cohort = await Cohort.findById(cohortId, { name: 1 }).lean();
  if (!cohort) throw new Error(`Cohort not found: ${cohortId}`);
  return cohort.name;
};

/** 링크 GET은 아무것도 바꾸지 않는다 (06번 MUST) */
export const getInviteInfo = async (code: string, user?: Member): Promise<InviteInfo> => {
  const invitation = await findInvitation(code);
  const { cohortId } = invitation.application;
  const [cohortName, cohortBadges] = await Promise.all([
    findCohortName(cohortId),
    getCohortBadges([cohortId]),
  ]);
  return {
    state: stateOf(invitation, new Date()),
    cohortName,
    cohortBadge: cohortBadges.get(String(cohortId))!,
    expiresAt: invitation.invite.expiresAt.toISOString(),
    linkedToMe: isLinkedTo(invitation, user?.id),
    needsEmailCode: needsEmailCode(invitation, user),
  };
};

const codeUsed = () => inviteError(409, 'CODE_USED', '이미 사용된 코드입니다.');
const inviteRevoked = () =>
  inviteError(410, 'INVITE_REVOKED', '더 이상 사용할 수 없는 초대 링크입니다.');

/** 코드 상태가 유효가 아니면 06번 판정 순서대로 409·410 */
const assertLinkable = (invitation: Invitation, userId: string, now: Date) => {
  const state = stateOf(invitation, now);
  if (state === 'USED') {
    if (isLinkedTo(invitation, userId)) {
      throw inviteError(409, 'ALREADY_LINKED', '이미 수강을 확정했습니다.');
    }
    throw codeUsed();
  }
  if (state === 'REVOKED') throw inviteRevoked();
  if (state === 'EXPIRED') throw inviteError(410, 'INVITE_EXPIRED', '만료된 초대 링크입니다.');
};

/** 이 회원이 지금 쓸 수 있는 초대인지 확인한다 (06번 POST 처리 순서) */
const findLinkable = async (code: string, userId: string, now: Date) => {
  const invitation = await findInvitation(code);
  assertLinkable(invitation, userId, now);
  const { application, student } = invitation;
  const sameCohort = await Student.exists({
    cohortId: application.cohortId,
    userId,
    ...(student ? { _id: { $ne: student._id } } : {}),
  });
  if (sameCohort) {
    throw inviteError(409, 'COHORT_ALREADY_LINKED', '이미 이 기수의 수강생으로 등록된 계정입니다.');
  }
  return invitation;
};

/** 인증번호를 보낼 신청 이메일. 쓸 수 없는 초대면 수강 확정과 같은 오류. 응답에 넣지 않는다 (06번 MUST) */
export const findInviteEmail = async (code: string, userId: string) =>
  (await findLinkable(code, userId, new Date())).application.email;

/** 수강 확정, 또는 연결을 해제했던 수강생의 계정 다시 연결 (06번 POST). 전화번호·성별은 저장만 하고 돌려주지 않는다 */
// SPEC: 06 PM 결정(2026-12-26) 수강생은 승인이 아니라 여기서 생긴다
export const linkInvite = async (code: string, user: Member, body: LinkInviteRequest) => {
  const now = new Date();
  const userId = user.id;
  const invitation = await findLinkable(code, userId, now);
  const { invite, application, student } = invitation;
  if (needsEmailCode(invitation, user)) {
    await assertEmailCode('LINK', application.email, body.emailCode);
  }
  const link = {
    phone: body.phone,
    gender: body.gender,
    userId,
    linkedAt: now,
    linkConsent: { kind: 'LINK' as const, version: LEGAL_VERSIONS.LINK, agreedAt: now },
  };
  const mongoose = await connectDB();
  let saved = false;
  await mongoose.connection.transaction(async (session) => {
    // 동시에 확정·재발급·취소·하차가 겹치면 아직 쓸 수 있는 코드일 때만 저장한다
    const used = await InviteCode.updateOne(
      { _id: invite._id, usedAt: null, revokedAt: null, expiresAt: { $gt: now } },
      { $set: { usedAt: now, usedBy: userId } },
      { session },
    );
    saved = used.modifiedCount === 1;
    if (!saved) return;
    if (student) {
      const linked = await Student.updateOne(
        { _id: student._id, userId: null, status: { $ne: 'DROPPED' } },
        { $set: link },
        { session },
      );
      if (linked.modifiedCount === 0) throw inviteRevoked();
      return;
    }
    const { _id: applicationId, cohortId, name, email } = application;
    const [created] = await Student.create([{ applicationId, cohortId, name, email, ...link }], {
      session,
    });
    const confirmed = await Application.updateOne(
      { _id: applicationId, status: 'ACCEPTED' },
      { $set: { status: 'CONFIRMED', confirmedAt: now, studentId: created!._id } },
      { session },
    );
    // 합격 취소가 먼저 저장됐다. 여기서 던지면 위의 저장도 모두 되돌린다
    if (confirmed.modifiedCount === 0) throw inviteRevoked();
  });
  if (!saved) {
    // 저장 직전에 코드가 바뀌었으면 다시 읽어 같은 순서로 판정한다
    assertLinkable(await findInvitation(code), userId, now);
    throw codeUsed();
  }
  return { cohortName: await findCohortName(application.cohortId) };
};
