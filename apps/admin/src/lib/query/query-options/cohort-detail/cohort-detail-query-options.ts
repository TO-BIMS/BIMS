import { queryOptions } from '@tanstack/react-query';

import { getCohortMonitor, getCohortStudents } from '@/api/cohort-detail';
import { cohortDetailKeys } from '@/lib/query/query-key';

export const cohortMonitorQueryOptions = (cohortId: string) =>
  queryOptions({
    queryKey: cohortDetailKeys.monitor(cohortId),
    queryFn: () => getCohortMonitor(cohortId),
  });

export const cohortStudentsQueryOptions = (cohortId: string) =>
  queryOptions({
    queryKey: cohortDetailKeys.students(cohortId),
    queryFn: () => getCohortStudents(cohortId),
  });
