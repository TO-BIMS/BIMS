import 'server-only';

import { randomBytes } from 'node:crypto';

import { ApiError, apiErrors } from '@repo/api';
import { Cohort, connectDB, Course, InviteCode, Student } from '@repo/db';
import { INVITE_CODE_EXPIRE_DAYS, type StudentStatus } from '@repo/db/constants';

import { notify } from '@/lib/email';
import type {
  ChangeStudentStatusRequest,
  DropStudentRequest,
  UpdateStudentRequest,
} from '@/lib/schema/students';

import { findStudent, toDetail, type StudentRecord } from './students';

const DAY_MS = 24 * 60 * 60 * 1000;
// SPEC: 07 PM 결정(2026-12-25) 가장 최근 코드가 만들어진 지 60초 안에는 다시 보내지 않는다. 메일이 가지 않은 코드는 제외(2026-12-26)
const INVITE_RESEND_INTERVAL_MS = 60 * 1000;
const INFO_FIELDS = ['name', 'email', 'phone', 'gender'] as const;

const droppedError = () =>
  new ApiError(409, 'STUDENT_DROPPED', '하차한 수강생입니다. 먼저 복귀 처리해 주세요.');

/** 정보 수정: 값이 바뀐 필드만 infoHistory에 남긴다. 모두 같으면 저장하지 않는다(07번, 2026-12-17) */
export const updateStudent = async (id: string, body: UpdateStudentRequest, adminId: string) => {
  const doc = await findStudent(id);
  const now = new Date();
  const changes: Record<string, string | null> = {};
  const history = [];
  for (const field of INFO_FIELDS) {
    const to = body[field];
    const from = doc[field] ?? null;
    if (to === undefined || to === from) continue;
    changes[field] = to;
    history.push({ field, from, to, by: adminId, at: now });
  }
  if (history.length === 0) return { data: await toDetail(doc), changed: false };

  await Student.updateOne(
    { _id: id },
    { $set: changes, $push: { infoHistory: { $each: history } } },
  );
  return { data: await toDetail(await findStudent(id)), changed: true };
};

/** 상태 변경(재적·휴학·수료). 하차한 수강생은 먼저 복귀해야 한다 */
export const changeStudentStatus = async (
  id: string,
  { to, reason }: ChangeStudentStatusRequest,
  adminId: string,
): Promise<StudentRecord> => {
  const doc = await findStudent(id);
  if (doc.status === 'DROPPED') throw droppedError();
  if (doc.status === to) throw new ApiError(409, 'SAME_STATUS', '이미 같은 상태입니다.');

  const entry = { from: doc.status, to, by: adminId, at: new Date(), reason };
  const result = await Student.updateOne(
    { _id: id, status: doc.status },
    { $set: { status: to }, $push: { statusHistory: entry } },
  );
  // 다른 요청이 먼저 상태를 바꿨으면 다시 읽어 처음부터 판단한다
  if (result.modifiedCount === 0) return changeStudentStatus(id, { to, reason }, adminId);
  return findStudent(id);
};

/** 하차: 상태·하차 기록과 쓰지 않은 초대 코드 무효를 한 트랜잭션으로 (07번 DROP MUST) */
export const dropStudent = async (
  id: string,
  { type, reason }: DropStudentRequest,
  adminId: string,
): Promise<StudentRecord> => {
  const doc = await findStudent(id);
  if (doc.status === 'DROPPED') {
    throw new ApiError(409, 'STUDENT_DROPPED', '이미 하차한 수강생입니다.');
  }
  const now = new Date();
  const mongoose = await connectDB();
  let modified = 0;
  await mongoose.connection.transaction(async (session) => {
    // 복귀 뒤 다시 하차하면 drop을 새 기록으로 덮어쓴다(07번, 2026-12-17)
    const result = await Student.updateOne(
      { _id: id, status: doc.status },
      {
        $set: { status: 'DROPPED', drop: { type, reason, droppedBy: adminId, droppedAt: now } },
        $push: { statusHistory: { from: doc.status, to: 'DROPPED', by: adminId, at: now, reason } },
      },
      { session },
    );
    modified = result.modifiedCount;
    if (modified === 0) return;
    await InviteCode.updateMany(
      { studentId: id, usedAt: null, revokedAt: null },
      { $set: { revokedAt: now } },
      { session },
    );
  });
  // 다른 요청이 먼저 상태를 바꿨으면 다시 읽어 처음부터 판단한다
  if (modified === 0) return dropStudent(id, { type, reason }, adminId);
  return findStudent(id);
};

/** 복귀: 재적으로 되돌리고 하차 기록은 남긴다. 초대 코드는 되살리지 않는다 */
export const restoreStudent = async (id: string, adminId: string) => {
  await connectDB();
  const now = new Date();
  const entry = { from: 'DROPPED' as StudentStatus, to: 'ENROLLED', by: adminId, at: now };
  const result = await Student.updateOne(
    { _id: id, status: 'DROPPED' },
    {
      $set: { status: 'ENROLLED', 'drop.restoredBy': adminId, 'drop.restoredAt': now },
      $push: { statusHistory: entry },
    },
  );
  if (result.modifiedCount === 0) {
    await findStudent(id);
    throw new ApiError(409, 'NOT_DROPPED', '하차 상태가 아닙니다.');
  }
  return findStudent(id);
};

/** 초대 재발송: 60초 제한 확인, 이전 코드 무효, 새 코드를 한 트랜잭션으로, 그 뒤 메일 (06·07·13번) */
export const reissueInvite = async (id: string) => {
  const baseUrl = process.env.APP_BASE_URL;
  // SPEC: 07 PM 결정(2026-12-17) APP_BASE_URL이 없으면(Preview) 승인과 같이 아무것도 바꾸지 않고 500
  if (!baseUrl) throw new Error('APP_BASE_URL is not set');
  const doc = await findStudent(id);
  if (doc.status === 'DROPPED') throw droppedError();
  if (doc.userId) throw new ApiError(409, 'ALREADY_LINKED', '이미 계정이 연동된 수강생입니다.');

  const now = new Date();
  const code = randomBytes(18).toString('base64url');
  const expiresAt = new Date(now.getTime() + INVITE_CODE_EXPIRE_DAYS * DAY_MS);
  const mongoose = await connectDB();
  await mongoose.connection.transaction(async (session) => {
    // 동시에 온 두 요청이 같은 문서를 고쳐 부딪치게 한다. 진 쪽은 다시 실행되어 새 코드를 보고 429가 된다
    await Student.updateOne({ _id: id }, { $set: { updatedAt: now } }, { session });
    const latest = await InviteCode.findOne({ studentId: id }, { createdAt: 1, emailFailedAt: 1 })
      .sort({ createdAt: -1 })
      .session(session)
      .lean();
    const waitMs =
      latest && !latest.emailFailedAt
        ? latest.createdAt.getTime() + INVITE_RESEND_INTERVAL_MS - Date.now()
        : 0;
    if (waitMs > 0) {
      throw apiErrors.rateLimited(
        Math.ceil(waitMs / 1000),
        '방금 초대 메일을 보냈습니다. 잠시 후 다시 시도해 주세요.',
      );
    }
    await InviteCode.updateMany(
      { studentId: id, usedAt: null, revokedAt: null },
      { $set: { revokedAt: now } },
      { session },
    );
    await InviteCode.create([{ code, studentId: id, cohortId: doc.cohortId, expiresAt }], {
      session,
    });
  });

  const cohort = await Cohort.findById(doc.cohortId, { number: 1, courseId: 1 }).lean();
  const course = await Course.findById(cohort!.courseId, { code: 1 }).lean();
  const email = await notify.accepted({
    to: doc.email,
    name: doc.name,
    cohort: { courseCode: course!.code, number: cohort!.number },
    inviteUrl: `${baseUrl}/invite/${code}`,
    expiresAt,
  });
  if (email !== 'SENT') {
    await InviteCode.updateOne({ code }, { $set: { emailFailedAt: new Date() } });
  }
  return { data: { inviteExpiresAt: expiresAt.toISOString(), email }, name: doc.name };
};

/** 연동 해제: 회원 연결만 지운다. 전화번호·성별과 초대 코드는 그대로 (06번) */
export const unlinkStudent = async (id: string) => {
  await connectDB();
  const result = await Student.updateOne(
    { _id: id, userId: { $ne: null } },
    { $set: { userId: null }, $unset: { linkedAt: 1 } },
  );
  const doc = await findStudent(id);
  if (result.modifiedCount === 0) {
    throw new ApiError(409, 'NOT_LINKED', '연동된 계정이 없습니다.');
  }
  return doc;
};
