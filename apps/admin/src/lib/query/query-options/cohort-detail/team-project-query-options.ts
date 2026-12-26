import { queryOptions } from '@tanstack/react-query';

import { getTeamProjects } from '@/api/cohort-detail';
import { cohortDetailKeys } from '@/lib/query/query-key';

export const teamProjectsQueryOptions = (cohortId: string) =>
  queryOptions({
    queryKey: cohortDetailKeys.teamProjects(cohortId),
    queryFn: () => getTeamProjects(cohortId),
  });
