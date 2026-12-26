import { useQuery } from '@tanstack/react-query';

import { cohortListQueryOptions } from '@/lib/query/query-options/cohorts';

export const useCohorts = () => useQuery(cohortListQueryOptions());
