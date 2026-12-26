import { useQuery } from '@tanstack/react-query';

import { cohortsBlockQueryOptions } from '@/lib/query/query-options/dashboard';

export const useCohortsBlock = () => useQuery(cohortsBlockQueryOptions());
