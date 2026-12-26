import 'server-only';

import { Application, BoardReport, Cohort, connectDB, Inquiry } from '@repo/db';
import { utcToKstDate } from '@repo/utils';

import type { AdminContext } from '@/lib/auth';
import type { PendingBlock } from '@/lib/schema/dashboard';
import { listUnconfirmed } from '@/lib/server/attendance';
import { canAccess } from '@/lib/server/role-permissions';

const DAY_MS = 24 * 60 * 60 * 1000;

const countUnconfirmed = async (now: Date) => {
  const items = await listUnconfirmed();
  const countOn = (at: Date) => items.filter(({ date }) => date === utcToKstDate(at)).length;
  return {
    total: items.length,
    yesterday: countOn(new Date(now.getTime() - DAY_MS)),
    today: countOn(now),
  };
};

const countApplications = async () => {
  const [total, cohortIds, reviewing, withPortfolio] = await Promise.all([
    Application.countDocuments({ status: 'SUBMITTED' }),
    Application.distinct('cohortId', { status: 'SUBMITTED' }),
    Application.countDocuments({ status: 'REVIEWING' }),
    Application.countDocuments({ status: 'REVIEWING', portfolio: { $exists: true } }),
  ]);
  // SPEC: 15 PM 결정(2026-12-18) 기수 이름은 모집 마감이 빠른 순, 같은 이름은 한 번만
  const cohorts = await Cohort.find({ _id: { $in: cohortIds } }, { name: 1 })
    .sort({ recruitEndAt: 1, _id: 1 })
    .lean();
  return {
    submitted: { total, cohortNames: [...new Set(cohorts.map(({ name }) => name))] },
    reviewing: { total: reviewing, withPortfolio },
  };
};

const countInquiries = async (now: Date) => {
  const [total, over24h] = await Promise.all([
    Inquiry.countDocuments({ status: 'OPEN' }),
    Inquiry.countDocuments({
      status: 'OPEN',
      createdAt: { $lte: new Date(now.getTime() - DAY_MS) },
    }),
  ]);
  return { total, over24h };
};

const countReports = async () => {
  const [posts, comments] = await Promise.all([
    BoardReport.countDocuments({ status: 'PENDING', targetType: 'POST' }),
    BoardReport.countDocuments({ status: 'PENDING', targetType: 'COMMENT' }),
  ]);
  return { total: posts + comments, posts, comments };
};

/** GET /api/dashboard/pending (15번). 신청 관리 권한이 없으면 신청을 조회하지 않고 null (21번) */
export const getPendingBlock = async (role: AdminContext['role']): Promise<PendingBlock> => {
  await connectDB();
  const now = new Date();
  const canViewApplications = await canAccess(role, 'APPLICATIONS');
  const [unconfirmed, applications, inquiries, reports] = await Promise.all([
    countUnconfirmed(now),
    canViewApplications ? countApplications() : { submitted: null, reviewing: null },
    countInquiries(now),
    countReports(),
  ]);
  return { unconfirmed, ...applications, inquiries, reports };
};
