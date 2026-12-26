import 'server-only';

import { ApiError, apiErrors, buildPageMeta } from '@repo/api';
import { connectDB, Course, Inquiry, type InquiryDoc } from '@repo/db';
import type { InquiryStatus } from '@repo/db/constants';
import { escapeRegex } from '@repo/utils';
import type { z } from 'zod';

import type {
  AdminInquiryDetail,
  AdminInquiryListItem,
  inquiryListQuerySchema,
} from '@/lib/schema/inquiries';
import { findAdminNames } from '@/lib/server/admin-users';

type ObjectId = InquiryDoc['statusHistory'][number]['by'];
export type InquiryRecord = InquiryDoc & { _id: ObjectId; createdAt: Date };
type ListQuery = z.infer<typeof inquiryListQuerySchema>;

const PREVIEW_LENGTH = 50;

/** 과정 id → 이름. 지운 과정은 Map에 없어 course가 null이 된다(11번, 2026-12-17) */
const findCourseNames = async (ids: (ObjectId | null | undefined)[]) => {
  const unique = ids.filter((id) => id);
  if (unique.length === 0) return new Map<string, string>();
  const courses = await Course.find({ _id: { $in: unique } }, { name: 1 }).lean();
  return new Map(courses.map((course) => [String(course._id), course.name]));
};

const toListItem = (doc: InquiryRecord, courseNames: Map<string, string>): AdminInquiryListItem => {
  const courseName = courseNames.get(String(doc.courseId));
  return {
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    type: doc.type,
    course: courseName ? { id: String(doc.courseId), name: courseName } : null,
    status: doc.status,
    // SPEC: 11 PM 결정(2026-12-17) 앞 50자만, 말줄임은 화면이 붙인다. 이모지가 반으로 잘리지 않게 글자 단위
    contentPreview: Array.from(doc.content).slice(0, PREVIEW_LENGTH).join(''),
    createdAt: doc.createdAt.toISOString(),
    repliedAt: doc.reply?.sentAt.toISOString() ?? null,
  };
};

/** 문의 문서 → 상세 응답 모양. 과정·관리자 이름을 한 번씩 조회한다 */
export const toDetail = async (doc: InquiryRecord): Promise<AdminInquiryDetail> => {
  const [courseNames, adminNames] = await Promise.all([
    findCourseNames([doc.courseId]),
    findAdminNames([...doc.statusHistory.map((entry) => entry.by), doc.reply?.sentBy]),
  ]);
  // 관리자는 지워도 이름이 남으므로 항상 찾는다 (02번 "관리자 계정 삭제")
  const ref = (id: ObjectId) => ({ id: String(id), name: adminNames.get(String(id))! });
  return {
    ...toListItem(doc, courseNames),
    content: doc.content,
    statusHistory: doc.statusHistory.map((entry) => ({
      from: entry.from,
      to: entry.to,
      by: ref(entry.by),
      at: entry.at.toISOString(),
    })),
    reply: doc.reply
      ? {
          body: doc.reply.body,
          sentBy: ref(doc.reply.sentBy),
          sentAt: doc.reply.sentAt.toISOString(),
        }
      : null,
  };
};

export const findInquiry = async (id: string) => {
  await connectDB();
  const doc = await Inquiry.findById(id).lean<InquiryRecord>();
  if (!doc) throw apiErrors.notFound();
  return doc;
};

/** 접수일 내림차순. q는 이름·이메일·내용 부분 일치 */
export const listInquiries = async ({ page, limit, type, courseId, status, q }: ListQuery) => {
  await connectDB();
  const pattern = q ? { $regex: escapeRegex(q), $options: 'i' } : undefined;
  const filter = {
    ...(type ? { type } : {}),
    ...(courseId ? { courseId } : {}),
    ...(status ? { status } : {}),
    ...(pattern ? { $or: [{ name: pattern }, { email: pattern }, { content: pattern }] } : {}),
  };
  const [docs, total] = await Promise.all([
    Inquiry.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean<InquiryRecord[]>(),
    Inquiry.countDocuments(filter),
  ]);
  const courseNames = await findCourseNames(docs.map((doc) => doc.courseId));
  return {
    data: docs.map((doc) => toListItem(doc, courseNames)),
    page: buildPageMeta({ page, limit, total }),
  };
};

/** 상태 변경. 바꾼 관리자와 함께 statusHistory에 남긴다 */
export const updateInquiryStatus = async (id: string, status: InquiryStatus, adminId: string) => {
  const doc = await findInquiry(id);
  const sameStatus = () => new ApiError(409, 'SAME_STATUS', '이미 같은 상태입니다.');
  if (doc.status === status) throw sameStatus();

  const updated = await Inquiry.findOneAndUpdate(
    { _id: id, status: { $ne: status } },
    {
      $set: { status },
      $push: { statusHistory: { from: doc.status, to: status, by: adminId, at: new Date() } },
    },
    { new: true },
  ).lean<InquiryRecord>();
  // 그사이 다른 관리자가 같은 상태로 바꿨다
  if (!updated) throw sameStatus();
  return toDetail(updated);
};
