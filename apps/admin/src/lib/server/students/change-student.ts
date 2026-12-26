import 'server-only';

import { ApiError } from '@repo/api';
import { connectDB, InviteCode, Student } from '@repo/db';
import type { StudentStatus } from '@repo/db/constants';

import type {
  ChangeStudentStatusRequest,
  DropStudentRequest,
  UpdateStudentRequest,
} from '@/lib/schema/students';
import { findApplication, reissueInvite } from '@/lib/server/applications';

import { findStudent, toDetail, type StudentRecord } from './students';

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
      { applicationId: doc.applicationId, usedAt: null, revokedAt: null },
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

/** 연결된 계정이 없는 수강생의 초대 재발송. 관리자가 고친 이름·이메일로 보낸다 (06·07번) */
export const resendStudentInvite = async (id: string) => {
  const doc = await findStudent(id);
  if (doc.status === 'DROPPED') throw droppedError();
  if (doc.userId) throw new ApiError(409, 'ALREADY_LINKED', '이미 계정이 연결된 수강생입니다.');
  const { data } = await reissueInvite(await findApplication(String(doc.applicationId)), doc);
  return { data, name: doc.name };
};

/** 계정 연결 해제: 회원 연결만 지운다. 전화번호·성별과 초대 코드는 그대로 (06번) */
export const unlinkStudent = async (id: string) => {
  await connectDB();
  const result = await Student.updateOne(
    { _id: id, userId: { $ne: null } },
    { $set: { userId: null }, $unset: { linkedAt: 1 } },
  );
  const doc = await findStudent(id);
  if (result.modifiedCount === 0) {
    throw new ApiError(409, 'NOT_LINKED', '연결된 계정이 없습니다.');
  }
  return doc;
};
