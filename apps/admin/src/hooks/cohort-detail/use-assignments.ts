import { useQuery } from '@tanstack/react-query';

import { assignmentsQueryOptions } from '@/lib/query/query-options/cohort-detail';

export const useAssignments = (cohortId: string) => useQuery(assignmentsQueryOptions(cohortId));
