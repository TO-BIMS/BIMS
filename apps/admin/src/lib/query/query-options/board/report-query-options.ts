import { queryOptions } from '@tanstack/react-query';

import { getReport, getReports } from '@/api/board';
import { reportKeys } from '@/lib/query/query-key';
import type { AdminBoardReportListQuery } from '@/lib/schema/board';

export const reportListQueryOptions = (query: AdminBoardReportListQuery) =>
  queryOptions({
    queryKey: reportKeys.list(query),
    queryFn: () => getReports(query),
  });

export const reportDetailQueryOptions = (reportId: string) =>
  queryOptions({
    queryKey: reportKeys.detail(reportId),
    queryFn: () => getReport(reportId),
  });
