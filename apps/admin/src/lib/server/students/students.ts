import 'server-only';

import { apiErrors, buildPageMeta } from '@repo/api';
import {
  Cohort,
  connectDB,
  findMemberUsers,
  getCohortBadges,
  Student,
  type StudentDoc,
} from '@repo/db';
import { escapeRegex } from '@repo/utils';
import type { z } from 'zod';

import type {
  AdminStudentDetail,
  AdminStudentListItem,
  studentListQuerySchema,
} from '@/lib/schema/students';
import { findAdminNames } from '@/lib/server/admin-users';
import { findInviteSummaries } from '@/lib/server/applications';

type ObjectId = StudentDoc['cohortId'];
export type StudentRecord = StudentDoc & { _id: ObjectId; createdAt: Date };
type ListQuery = z.infer<typeof studentListQuerySchema>;

const findCohortNames = async (ids: ObjectId[]) => {
  const cohorts = await Cohort.find({ _id: { $in: ids } }, { name: 1 }).lean();
  return new Map(cohorts.map((cohort) => [String(cohort._id), cohort.name]));
};

const toListItem = (
  doc: StudentRecord,
  cohortNames: Map<string, string>,
  cohortBadges: Map<string, string>,
): AdminStudentListItem => ({
  id: String(doc._id),
  cohortId: String(doc.cohortId),
  cohortName: cohortNames.get(String(doc.cohortId))!,
  cohortBadge: cohortBadges.get(String(doc.cohortId))!,
  name: doc.name,
  email: doc.email,
  status: doc.status,
  createdAt: doc.createdAt.toISOString(),
});

export const findStudent = async (id: string) => {
  await connectDB();
  const doc = await Student.findById(id).lean<StudentRecord>();
  if (!doc) throw apiErrors.notFound();
  return doc;
};

/** 이름순. q는 이름·이메일 부분 일치 */
export const listStudents = async ({ page, limit, cohortId, status, q }: ListQuery) => {
  await connectDB();
  const pattern = q ? { $regex: escapeRegex(q), $options: 'i' } : undefined;
  const filter = {
    ...(cohortId ? { cohortId } : {}),
    ...(status ? { status } : {}),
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
  const cohortIds = docs.map((doc) => doc.cohortId);
  const [cohortNames, cohortBadges] = await Promise.all([
    findCohortNames(cohortIds),
    getCohortBadges(cohortIds),
  ]);
  return {
    data: docs.map((doc) => toListItem(doc, cohortNames, cohortBadges)),
    page: buildPageMeta({ page, limit, total }),
  };
};

/** 수강생 문서 → 상세 응답. 이력·메모는 쌓인 순서의 반대(최신순)로 */
export const toDetail = async (doc: StudentRecord): Promise<AdminStudentDetail> => {
  const memos = doc.memos ?? [];
  const [cohortNames, cohortBadges, invites, members, adminNames] = await Promise.all([
    findCohortNames([doc.cohortId]),
    getCohortBadges([doc.cohortId]),
    doc.userId ? undefined : findInviteSummaries([doc.applicationId]),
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
  const member = doc.userId ? members.get(String(doc.userId)) : undefined;
  const drop = doc.drop;
  return {
    ...toListItem(doc, cohortNames, cohortBadges),
    phone: doc.phone ?? null,
    gender: doc.gender ?? null,
    linkedAt: doc.linkedAt?.toISOString() ?? null,
    member: member ? { id: String(member._id), nickname: member.name } : null,
    invite: invites?.get(String(doc.applicationId)) ?? null,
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
    memos: [...memos].reverse().map((memo) => ({
      id: String(memo._id),
      content: memo.content,
      by: ref(memo.by),
      at: memo.at.toISOString(),
    })),
  };
};
