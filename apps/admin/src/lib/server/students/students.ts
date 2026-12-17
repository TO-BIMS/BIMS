import 'server-only';

import { apiErrors, buildPageMeta } from '@repo/api';
import {
  Cohort,
  connectDB,
  findMemberUsers,
  getCohortBadges,
  InviteCode,
  Student,
  type InviteCodeDoc,
  type StudentDoc,
} from '@repo/db';
import type { InviteState } from '@repo/db/schemas';
import { escapeRegex } from '@repo/utils';
import type { z } from 'zod';

import type {
  AdminStudentDetail,
  AdminStudentListItem,
  studentListQuerySchema,
} from '@/lib/schema/students';
import { findAdminNames } from '@/lib/server/admin-users';

type ObjectId = StudentDoc['cohortId'];
export type StudentRecord = StudentDoc & { _id: ObjectId; createdAt: Date };
type InviteRecord = InviteCodeDoc & { _id: ObjectId; createdAt: Date };
type ListQuery = z.infer<typeof studentListQuerySchema>;

/** 06번 상태 판정 순서: 사용됨 > 무효 > 만료 > 유효 */
const toInviteState = (invite: InviteRecord, now: Date): InviteState => {
  if (invite.usedAt) return 'USED';
  if (invite.revokedAt) return 'REVOKED';
  if (invite.expiresAt < now) return 'EXPIRED';
  return 'VALID';
};

/** 수강생별 초대 코드(최신순) */
const findInvites = async (studentIds: ObjectId[]) => {
  const invites = await InviteCode.find({ studentId: { $in: studentIds } })
    .sort({ createdAt: -1, _id: -1 })
    .lean<InviteRecord[]>();
  const byStudent = new Map<string, InviteRecord[]>();
  for (const invite of invites) {
    const key = String(invite.studentId);
    byStudent.set(key, [...(byStudent.get(key) ?? []), invite]);
  }
  return byStudent;
};

const findCohortNames = async (ids: ObjectId[]) => {
  const cohorts = await Cohort.find({ _id: { $in: ids } }, { name: 1 }).lean();
  return new Map(cohorts.map((cohort) => [String(cohort._id), cohort.name]));
};

const toListItem = (
  doc: StudentRecord,
  cohortNames: Map<string, string>,
  invites: InviteRecord[],
  now: Date,
): AdminStudentListItem => {
  const latest = invites[0];
  return {
    id: String(doc._id),
    cohortId: String(doc.cohortId),
    cohortName: cohortNames.get(String(doc.cohortId))!,
    name: doc.name,
    email: doc.email,
    status: doc.status,
    linked: Boolean(doc.userId),
    inviteState: latest ? toInviteState(latest, now) : null,
    inviteExpiresAt: latest?.expiresAt.toISOString() ?? null,
    createdAt: doc.createdAt.toISOString(),
  };
};

export const findStudent = async (id: string) => {
  await connectDB();
  const doc = await Student.findById(id).lean<StudentRecord>();
  if (!doc) throw apiErrors.notFound();
  return doc;
};

/** 이름순. q는 이름·이메일 부분 일치 */
export const listStudents = async ({ page, limit, cohortId, status, linked, q }: ListQuery) => {
  await connectDB();
  const pattern = q ? { $regex: escapeRegex(q), $options: 'i' } : undefined;
  const filter = {
    ...(cohortId ? { cohortId } : {}),
    ...(status ? { status } : {}),
    ...(linked === undefined ? {} : { userId: linked ? { $ne: null } : null }),
    ...(pattern ? { $or: [{ name: pattern }, { email: pattern }] } : {}),
  };
  const [docs, total] = await Promise.all([
    Student.find(filter)
      .sort({ name: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean<StudentRecord[]>(),
    Student.countDocuments(filter),
  ]);
  const ids = docs.map((doc) => doc._id);
  const [cohortNames, invites] = await Promise.all([
    findCohortNames(docs.map((doc) => doc.cohortId)),
    findInvites(ids),
  ]);
  const now = new Date();
  return {
    data: docs.map((doc) => toListItem(doc, cohortNames, invites.get(String(doc._id)) ?? [], now)),
    page: buildPageMeta({ page, limit, total }),
  };
};

/** 수강생 문서 → 상세 응답. 이력·메모는 쌓인 순서의 반대(최신순)로 */
export const toDetail = async (doc: StudentRecord): Promise<AdminStudentDetail> => {
  const memos = doc.memos ?? [];
  const [cohortNames, badges, invites, members, adminNames] = await Promise.all([
    findCohortNames([doc.cohortId]),
    getCohortBadges([doc.cohortId]),
    findInvites([doc._id]),
    findMemberUsers([doc.userId]),
    findAdminNames([
      ...doc.statusHistory.map((entry) => entry.by),
      ...doc.infoHistory.map((entry) => entry.by),
      ...memos.map((memo) => memo.by),
      doc.drop?.droppedBy,
      doc.drop?.restoredBy,
    ]),
  ]);
  // 관리자는 지워도 이름이 남으므로 항상 찾는다 (02번 "관리자 계정 삭제")
  const ref = (id: ObjectId) => ({ id: String(id), name: adminNames.get(String(id))! });
  const now = new Date();
  const studentInvites = invites.get(String(doc._id)) ?? [];
  const member = doc.userId ? members.get(String(doc.userId)) : undefined;
  const drop = doc.drop;
  return {
    ...toListItem(doc, cohortNames, studentInvites, now),
    cohortBadge: badges.get(String(doc.cohortId))!,
    phone: doc.phone ?? null,
    gender: doc.gender ?? null,
    linkedAt: doc.linkedAt?.toISOString() ?? null,
    member: member ? { id: String(member._id), nickname: member.name } : null,
    drop: drop
      ? {
          type: drop.type,
          reason: drop.reason,
          droppedBy: ref(drop.droppedBy),
          droppedAt: drop.droppedAt.toISOString(),
          restoredBy: drop.restoredBy ? ref(drop.restoredBy) : null,
          restoredAt: drop.restoredAt?.toISOString() ?? null,
        }
      : null,
    statusHistory: [...doc.statusHistory].reverse().map((entry) => ({
      from: entry.from,
      to: entry.to,
      by: ref(entry.by),
      at: entry.at.toISOString(),
      reason: entry.reason ?? null,
    })),
    infoHistory: [...doc.infoHistory].reverse().map((entry) => ({
      field: entry.field,
      from: entry.from ?? null,
      to: entry.to ?? null,
      by: ref(entry.by),
      at: entry.at.toISOString(),
    })),
    inviteCodes: studentInvites.map((invite) => ({
      state: toInviteState(invite, now),
      expiresAt: invite.expiresAt.toISOString(),
      usedAt: invite.usedAt?.toISOString() ?? null,
      revokedAt: invite.revokedAt?.toISOString() ?? null,
      createdAt: invite.createdAt.toISOString(),
    })),
    memos: [...memos].reverse().map((memo) => ({
      id: String(memo._id),
      content: memo.content,
      by: ref(memo.by),
      at: memo.at.toISOString(),
    })),
  };
};
