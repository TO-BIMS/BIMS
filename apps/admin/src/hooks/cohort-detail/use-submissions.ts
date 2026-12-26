import { useQuery } from '@tanstack/react-query';

import { submissionsQueryOptions } from '@/lib/query/query-options/cohort-detail';

export const useSubmissions = (assignmentId: string) =>
  useQuery(submissionsQueryOptions(assignmentId));
