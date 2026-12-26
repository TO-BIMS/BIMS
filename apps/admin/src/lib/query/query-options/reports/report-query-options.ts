import { queryOptions } from '@tanstack/react-query';

import { getReportExports, previewReport } from '@/api/reports';
import { reportExportKeys, reportPreviewKeys } from '@/lib/query/query-key';
import type { ReportExportListQuery, ReportPreviewRequest } from '@/lib/schema/reports';

export const reportExportListQueryOptions = (query: ReportExportListQuery) =>
  queryOptions({
    queryKey: reportExportKeys.list(query),
    queryFn: () => getReportExports(query),
  });

export const reportPreviewQueryOptions = (request: ReportPreviewRequest) =>
  queryOptions({
    queryKey: reportPreviewKeys.detail(request),
    queryFn: () => previewReport(request),
    // PDF 만들기는 오래 걸려서 보는 동안 다시 부르지 않고, 화면을 떠나면 지워 다음에는 최신 내용으로 만든다
    staleTime: Infinity,
    gcTime: 0,
  });
