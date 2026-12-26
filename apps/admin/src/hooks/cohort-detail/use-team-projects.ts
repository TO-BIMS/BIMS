import { useQuery } from '@tanstack/react-query';

import { teamProjectsQueryOptions } from '@/lib/query/query-options/cohort-detail';

export const useTeamProjects = (cohortId: string) => useQuery(teamProjectsQueryOptions(cohortId));
