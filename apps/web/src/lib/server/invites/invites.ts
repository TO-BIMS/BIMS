import 'server-only';

import { ApiError } from '@repo/api';
import {
  Cohort,
  connectDB,
  InviteCode,
  Student,
  type InviteCodeDoc,
  type StudentDoc,
} from '@repo/db';
import { LEGAL_VERSIONS } from '@repo/db/constants';
import type { InviteState } from '@repo/db/schemas';

import type { InviteInfo, LinkInviteRequest } from '@/lib/schema/invites';

type ObjectId = InviteCodeDoc['studentId'];
type InviteRecord = InviteCodeDoc & { _id: ObjectId };
type StudentRecord = Pick<StudentDoc, 'cohortId' | 'status' | 'userId'> & { _id: ObjectId };

const inviteError = (status: number, code: string, message: string) =>
  new ApiError(status, code, message);

/** 코드와 그 수강생. 없으면 404 (06번, GET·POST 같은 문구) */
const findInvite = async (code: string) => {
  await connectDB();
  const invite = await InviteCode.findOne({ code }).lean<InviteRecord>();
  if (!invite) throw inviteError(404, 'NOT_FOUND', '존재하지 않는 초대 링크입니다.');
  const student = await Student.findById(invite.studentId, {
    cohortId: 1,
    status: 1,
    userId: 1,
  }).lean<StudentRecord>();
  return { invite, student: student! };
};

/** 판정 순서: 사용됨 > 무효(재발급·DROP) > 만료 > 유효 */
const stateOf = (invite: InviteRecord, student: StudentRecord, now: Date): InviteState => {
  if (invite.usedAt) return 'USED';
  if (invite.revokedAt || student.status === 'DROPPED') return 'REVOKED';
  if (invite.expiresAt < now) return 'EXPIRED';
  return 'VALID';
};

/** 이 코드로 연동했고 지금도 연동돼 있는 본인. 연결 해제 후에는 false */
const isLinkedTo = (invite: InviteRecord, student: StudentRecord, userId?: string) =>
  Boolean(userId && String(invite.usedBy) === userId && String(student.userId) === userId);

const findCohortName = async (cohortId: StudentRecord['cohortId']) => {
  const cohort = await Cohort.findById(cohortId, { name: 1 }).lean();
  if (!cohort) throw new Error(`Cohort not found: ${cohortId}`);
  return cohort.name;
};

/** 링크 GET은 아무것도 바꾸지 않는다 (06번 MUST) */
export const getInviteInfo = async (code: string, userId?: string): Promise<InviteInfo> => {
  const { invite, student } = await findInvite(code);
  return {
    state: stateOf(invite, student, new Date()),
    cohortName: await findCohortName(student.cohortId),
    expiresAt: invite.expiresAt.toISOString(),
    linkedToMe: isLinkedTo(invite, student, userId),
  };
};

const codeUsed = () => inviteError(409, 'CODE_USED', '이미 사용된 코드입니다.');

/** 코드 상태가 유효가 아니면 06번 판정 순서대로 409·410 */
const assertLinkable = (
  invite: InviteRecord,
  student: StudentRecord,
  userId: string,
  now: Date,
) => {
  const state = stateOf(invite, student, now);
  if (state === 'USED') {
    if (isLinkedTo(invite, student, userId)) {
      throw inviteError(409, 'ALREADY_LINKED', '이미 연결되었습니다.');
    }
    throw codeUsed();
  }
  if (state === 'REVOKED') {
    throw inviteError(410, 'INVITE_REVOKED', '더 이상 사용할 수 없는 초대 링크입니다.');
  }
  if (state === 'EXPIRED') throw inviteError(410, 'INVITE_EXPIRED', '만료된 초대 링크입니다.');
};

/** 계정 연동 (06번 POST 처리 2~8). 전화번호·성별은 저장만 하고 돌려주지 않는다 */
export const linkInvite = async (code: string, userId: string, body: LinkInviteRequest) => {
  const { invite, student } = await findInvite(code);
  const now = new Date();
  assertLinkable(invite, student, userId, now);
  const sameCohort = await Student.exists({
    cohortId: student.cohortId,
    userId,
    _id: { $ne: student._id },
  });
  if (sameCohort) {
    throw inviteError(409, 'COHORT_ALREADY_LINKED', '이미 이 기수에 연동된 계정입니다.');
  }

  const mongoose = await connectDB();
  let saved = false;
  await mongoose.connection.transaction(async (session) => {
    // 동시에 연동·재발급·하차가 겹치면 아직 쓸 수 있는 코드일 때만 저장한다
    const used = await InviteCode.updateOne(
      { _id: invite._id, usedAt: null, revokedAt: null, expiresAt: { $gt: now } },
      { $set: { usedAt: now, usedBy: userId } },
      { session },
    );
    if (used.modifiedCount === 0) return;
    saved = true;
    await Student.updateOne(
      { _id: student._id },
      {
        $set: {
          phone: body.phone,
          gender: body.gender,
          userId,
          linkedAt: now,
          linkConsent: { kind: 'LINK', version: LEGAL_VERSIONS.LINK, agreedAt: now },
        },
      },
      { session },
    );
  });
  if (!saved) {
    // 저장 직전에 코드가 바뀌었으면 다시 읽어 같은 순서로 판정한다
    const latest = await findInvite(code);
    assertLinkable(latest.invite, latest.student, userId, now);
    throw codeUsed();
  }
  return { cohortName: await findCohortName(student.cohortId) };
};
