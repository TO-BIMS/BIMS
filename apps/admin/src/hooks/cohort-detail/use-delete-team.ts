import { useMutation } from '@tanstack/react-query';

import { deleteTeam } from '@/api/cohort-detail';

import { useRefreshTeamProjects } from './use-refresh-team-projects';

export const useDeleteTeam = (cohortId: string, teamProjectId: string, teamId: string) => {
  const refresh = useRefreshTeamProjects(cohortId);

  return useMutation({
    mutationFn: () => deleteTeam(teamProjectId, teamId),
    onSuccess: refresh,
  });
};
