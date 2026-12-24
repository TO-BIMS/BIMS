import { queryOptions } from '@tanstack/react-query';

import { getAssignments, getSubmissions } from '@/api/cohort-detail';
import { cohortDetailKeys } from '@/lib/query/query-key';

export const assignmentsQueryOptions = (cohortId: string) =>
  queryOptions({
    queryKey: cohortDetailKeys.assignments(cohortId),
    queryFn: () => getAssignments(cohortId),
  });

export const submissionsQueryOptions = (assignmentId: string) =>
  queryOptions({
    queryKey: cohortDetailKeys.submissions(assignmentId),
    queryFn: () => getSubmissions(assignmentId),
  });
