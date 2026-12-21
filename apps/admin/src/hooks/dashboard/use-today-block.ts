import { useQuery } from '@tanstack/react-query';

import { todayBlockQueryOptions } from '@/lib/query/query-options/dashboard';

export const useTodayBlock = () => useQuery(todayBlockQueryOptions());
