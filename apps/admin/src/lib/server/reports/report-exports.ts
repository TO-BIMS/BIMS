import 'server-only';

import { buildPageMeta } from '@repo/api';
import { Cohort, connectDB, ReportExport as ReportExportModel } from '@repo/db';
import { kstDateToUtc, utcToKstDate } from '@repo/utils';
import type { z } from 'zod';

import type {
  ReportExport,
  ReportExportFormat,
  reportExportListQuerySchema,
  ReportRequest,
} from '@/lib/schema/reports';
import { findAdminNames } from '@/lib/server/admin-users';

/** 내보내기 기록 저장. 실패하면 에러가 그대로 나가 파일을 주지 않는다 (14번) */
export const saveReportExport = async (request: ReportRequest, adminId: string, now: Date) => {
  await ReportExportModel.create({
    type: request.type,
    cohortId: request.cohortId,
    format: request.format,
    periodFrom: kstDateToUtc(request.from),
    periodTo: kstDateToUtc(request.to),
    exportedBy: adminId,
    exportedAt: now,
  });
};

type ListQuery = z.output<typeof reportExportListQuerySchema>;

/** GET /api/reports/exports (14번), 최신순 */
export const listReportExports = async ({ page, limit, cohortId, type }: ListQuery) => {
  await connectDB();
  const filter = { ...(cohortId && { cohortId }), ...(type && { type }) };
  const [exports, total] = await Promise.all([
    ReportExportModel.find(filter)
      .sort({ exportedAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    ReportExportModel.countDocuments(filter),
  ]);
  const [cohorts, adminNames] = await Promise.all([
    Cohort.find({ _id: { $in: exports.map((item) => item.cohortId) } }, { name: 1 }).lean(),
    findAdminNames(exports.map((item) => item.exportedBy)),
  ]);
  const cohortNames = new Map(cohorts.map((cohort) => [String(cohort._id), cohort.name]));
  const data: ReportExport[] = exports.map((item) => ({
    id: String(item._id),
    type: item.type,
    cohortId: String(item.cohortId),
    cohortName: cohortNames.get(String(item.cohortId)) ?? '',
    format: item.format as ReportExportFormat,
    periodFrom: utcToKstDate(item.periodFrom),
    periodTo: utcToKstDate(item.periodTo),
    exportedBy: { id: String(item.exportedBy), name: adminNames.get(String(item.exportedBy))! },
    exportedAt: item.exportedAt.toISOString(),
  }));
  return { data, page: buildPageMeta({ page, limit, total }) };
};
