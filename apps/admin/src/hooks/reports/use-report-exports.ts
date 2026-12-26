import { useQuery } from '@tanstack/react-query';

import { reportExportListQueryOptions } from '@/lib/query/query-options/reports';
import type { ReportExportListQuery } from '@/lib/schema/reports';

export const useReportExports = (query: ReportExportListQuery) =>
  useQuery(reportExportListQueryOptions(query));
