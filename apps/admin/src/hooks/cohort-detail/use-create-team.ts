import { useMutation } from '@tanstack/react-query';

import { createTeam } from '@/api/cohort-detail';
import type { TeamRequest } from '@/lib/schema/cohort-detail';

import { useRefreshTeamProjects } from './use-refresh-team-projects';

export const useCreateTeam = (cohortId: string, teamProjectId: string) => {
  const refresh = useRefreshTeamProjects(cohortId);

  return useMutation({
    mutationFn: (request: TeamRequest) => createTeam(teamProjectId, request),
    onSuccess: refresh,
  });
};
