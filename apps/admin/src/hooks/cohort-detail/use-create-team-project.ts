import { useMutation } from '@tanstack/react-query';

import { createTeamProject } from '@/api/cohort-detail';
import type { TeamProjectRequest } from '@/lib/schema/cohort-detail';

import { useRefreshTeamProjects } from './use-refresh-team-projects';

export const useCreateTeamProject = (cohortId: string) => {
  const refresh = useRefreshTeamProjects(cohortId);

  return useMutation({
    mutationFn: (request: TeamProjectRequest) => createTeamProject(cohortId, request),
    onSuccess: refresh,
  });
};
