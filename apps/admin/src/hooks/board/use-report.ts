import { useQuery } from '@tanstack/react-query';

import { reportDetailQueryOptions } from '@/lib/query/query-options/board';

export const useReport = (reportId: string) => useQuery(reportDetailQueryOptions(reportId));
