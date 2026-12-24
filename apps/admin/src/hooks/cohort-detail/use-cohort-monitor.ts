import { useQuery } from '@tanstack/react-query';

import { cohortMonitorQueryOptions } from '@/lib/query/query-options/cohort-detail';

export const useCohortMonitor = (cohortId: string) => useQuery(cohortMonitorQueryOptions(cohortId));
