import { useQuery } from '@tanstack/react-query';

import { reportListQueryOptions } from '@/lib/query/query-options/board';
import type { AdminBoardReportListQuery } from '@/lib/schema/board';

export const useReports = (query: AdminBoardReportListQuery) =>
  useQuery(reportListQueryOptions(query));
