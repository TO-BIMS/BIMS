import { useMutation } from '@tanstack/react-query';

import { deleteTeamProject } from '@/api/cohort-detail';

import { useRefreshTeamProjects } from './use-refresh-team-projects';

export const useDeleteTeamProject = (cohortId: string, id: string) => {
  const refresh = useRefreshTeamProjects(cohortId);

  return useMutation({
    mutationFn: () => deleteTeamProject(id),
    onSuccess: refresh,
  });
};
