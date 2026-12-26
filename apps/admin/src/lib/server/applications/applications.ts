import 'server-only';

import { ApiError, apiErrors, buildPageMeta } from '@repo/api';
import { Application, Cohort, connectDB, getCohortBadges, type ApplicationDoc } from '@repo/db';
import { escapeRegex } from '@repo/utils';
import type { z } from 'zod';

import type {
  AdminApplicationDetail,
  AdminApplicationListItem,
  applicationListQuerySchema,
} from '@/lib/schema/applications';
import type { InviteSummary } from '@/lib/schema/invites';
import { findAdminNames } from '@/lib/server/admin-users';
import { createDownloadUrl } from '@/lib/storage';

import { findInviteExpiredAts, findInviteSummaries } from './invites';

type ObjectId = ApplicationDoc['cohortId'];
export type ApplicationRecord = ApplicationDoc & { _id: ObjectId; createdAt: Date };
type ListQuery = z.infer<typeof applicationListQuerySchema>;

const DOWNLOAD_URL_MS = 5 * 60 * 1000;

const findCohortNames = async (ids: ObjectId[]) => {
  const cohorts = await Cohort.find({ _id: { $in: ids } }, { name: 1 }).lean();
  return new Map(cohorts.map((cohort) => [String(cohort._id), cohort.name]));
};

/** 확정 대기 신청만 초대 코드 상태를 보여 준다 */
const findPendingInvites = (docs: ApplicationRecord[]) =>
  findInviteSummaries(docs.filter((doc) => doc.status === 'ACCEPTED').map((doc) => doc._id));

const toListItem = (
  doc: ApplicationRecord,
  cohortNames: Map<string, string>,
  cohortBadges: Map<string, string>,
  invites: Map<string, InviteSummary>,
): AdminApplicationListItem => ({
  id: String(doc._id),
  cohortId: String(doc.cohortId),
  cohortName: cohortNames.get(String(doc.cohortId))!,
  cohortBadge: cohortBadges.get(String(doc.cohortId))!,
  name: doc.name,
  email: doc.email,
  status: doc.status,
  hasPortfolio: Boolean(doc.portfolio),
  hasEssay: Boolean(doc.essay),
  createdAt: doc.createdAt.toISOString(),
  decidedAt: doc.decidedAt?.toISOString() ?? null,
  invite: invites.get(String(doc._id)) ?? null,
});

export const toDetail = async (doc: ApplicationRecord): Promise<AdminApplicationDetail> => {
  const [cohortNames, cohortBadges, invites, inviteExpiredAts, adminNames] = await Promise.all([
    findCohortNames([doc.cohortId]),
    getCohortBadges([doc.cohortId]),
    findPendingInvites([doc]),
    findInviteExpiredAts(doc),
    findAdminNames([doc.reviewedBy, doc.decidedBy, doc.cancel?.canceledBy]),
  ]);
  const ref = (id: ObjectId | null | undefined) =>
    id ? { id: String(id), name: adminNames.get(String(id))! } : null;
  const { portfolio, cancel } = doc;
  return {
    ...toListItem(doc, cohortNames, cohortBadges, invites),
    essay: doc.essay ?? null,
    portfolio: portfolio
      ? {
          fileName: portfolio.fileName,
          size: portfolio.size,
          mime: portfolio.mime,
          state: portfolio.deletedAt ? 'DELETED' : 'AVAILABLE',
          deleteError: portfolio.deleteError ?? null,
        }
      : null,
    reviewedBy: ref(doc.reviewedBy),
    reviewedAt: doc.reviewedAt?.toISOString() ?? null,
    decidedBy: ref(doc.decidedBy),
    confirmedAt: doc.confirmedAt?.toISOString() ?? null,
    studentId: doc.studentId ? String(doc.studentId) : null,
    inviteExpiredAts,
    cancel: cancel
      ? {
          type: cancel.type,
          memo: cancel.memo ?? null,
          canceledBy: ref(cancel.canceledBy)!,
          canceledAt: cancel.canceledAt.toISOString(),
        }
      : null,
  };
};

export const findApplication = async (id: string) => {
  await connectDB();
  const doc = await Application.findById(id).lean<ApplicationRecord>();
  if (!doc) throw apiErrors.notFound();
  return doc;
};

/** 신청일 내림차순. q는 이름·이메일 부분 일치 */
export const listApplications = async ({ page, limit, cohortId, status, q }: ListQuery) => {
  await connectDB();
  const pattern = q ? { $regex: escapeRegex(q), $options: 'i' } : undefined;
  const filter = {
    ...(cohortId ? { cohortId } : {}),
    ...(status ? { status } : {}),
    ...(pattern ? { $or: [{ name: pattern }, { email: pattern }] } : {}),
  };
  const [docs, total] = await Promise.all([
    Application.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean<ApplicationRecord[]>(),
    Application.countDocuments(filter),
  ]);
  const cohortIds = docs.map((doc) => doc.cohortId);
  const [cohortNames, cohortBadges, invites] = await Promise.all([
    findCohortNames(cohortIds),
    getCohortBadges(cohortIds),
    findPendingInvites(docs),
  ]);
  return {
    data: docs.map((doc) => toListItem(doc, cohortNames, cohortBadges, invites)),
    page: buildPageMeta({ page, limit, total }),
  };
};

/** 처리 전 포트폴리오만 5분짜리 다운로드 주소를 준다 */
export const getPortfolioUrl = async (id: string) => {
  const { portfolio, decidedAt } = await findApplication(id);
  if (!portfolio) throw apiErrors.notFound();
  // SPEC: 05 PM 결정(2026-12-26) 처리된 신청은 파일 삭제에 실패했어도 받을 수 없다
  if (decidedAt || portfolio.deletedAt)
    throw new ApiError(410, 'PORTFOLIO_DELETED', '파일이 삭제되었습니다.');
  const expiresAt = new Date(Date.now() + DOWNLOAD_URL_MS);
  return { url: await createDownloadUrl(portfolio.key), expiresAt: expiresAt.toISOString() };
};
