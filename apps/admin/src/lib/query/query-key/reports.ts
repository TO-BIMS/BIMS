import type { ReportExportListQuery, ReportPreviewRequest } from '@/lib/schema/reports';

/** 게시판 신고가 reportKeys를 써서 이름을 다르게 둔다 */
export const reportExportKeys = {
  all: ['report-exports'] as const,
  list: (query: ReportExportListQuery) => [...reportExportKeys.all, query] as const,
};

export const reportPreviewKeys = {
  detail: (request: ReportPreviewRequest) => ['report-preview', request] as const,
};
