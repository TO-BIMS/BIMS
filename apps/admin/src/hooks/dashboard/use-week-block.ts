import { useQuery } from '@tanstack/react-query';

import { weekBlockQueryOptions } from '@/lib/query/query-options/dashboard';

export const useWeekBlock = () => useQuery(weekBlockQueryOptions());
