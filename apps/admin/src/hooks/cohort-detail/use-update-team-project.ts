import { useMutation } from '@tanstack/react-query';

import { updateTeamProject } from '@/api/cohort-detail';
import type { TeamProjectRequest } from '@/lib/schema/cohort-detail';

import { useRefreshTeamProjects } from './use-refresh-team-projects';

export const useUpdateTeamProject = (cohortId: string, id: string) => {
  const refresh = useRefreshTeamProjects(cohortId);

  return useMutation({
    mutationFn: (request: TeamProjectRequest) => updateTeamProject(id, request),
    onSuccess: refresh,
  });
};
