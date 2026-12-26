import { useMutation } from '@tanstack/react-query';

import { updateTeam } from '@/api/cohort-detail';
import type { TeamRequest } from '@/lib/schema/cohort-detail';

import { useRefreshTeamProjects } from './use-refresh-team-projects';

export const useUpdateTeam = (cohortId: string, teamProjectId: string, teamId: string) => {
  const refresh = useRefreshTeamProjects(cohortId);

  return useMutation({
    mutationFn: (request: TeamRequest) => updateTeam(teamProjectId, teamId, request),
    onSuccess: refresh,
  });
};
