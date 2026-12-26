import { useQuery } from '@tanstack/react-query';

import { reportPreviewQueryOptions } from '@/lib/query/query-options/reports';
import type { ReportPreviewRequest } from '@/lib/schema/reports';

export const useReportPreview = (request: ReportPreviewRequest) =>
  useQuery(reportPreviewQueryOptions(request));
