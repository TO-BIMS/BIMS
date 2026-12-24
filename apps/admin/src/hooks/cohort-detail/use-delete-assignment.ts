import { useMutation } from '@tanstack/react-query';

import { deleteAssignment } from '@/api/cohort-detail';

import { useRefreshAssignments } from './use-refresh-assignments';

export const useDeleteAssignment = (cohortId: string) => {
  const refresh = useRefreshAssignments(cohortId);

  return useMutation({ mutationFn: deleteAssignment, onSuccess: refresh });
};
