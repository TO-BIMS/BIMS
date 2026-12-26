import { useQuery } from '@tanstack/react-query';

import { cohortStudentsQueryOptions } from '@/lib/query/query-options/cohort-detail';

export const useCohortStudents = (cohortId: string) =>
  useQuery(cohortStudentsQueryOptions(cohortId));
