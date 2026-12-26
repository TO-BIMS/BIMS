import { useMutation } from '@tanstack/react-query';

import { createAssignment } from '@/api/cohort-detail';
import type { AssignmentRequest } from '@/lib/schema/cohort-detail';

import { useRefreshAssignments } from './use-refresh-assignments';

export const useCreateAssignment = (cohortId: string) => {
  const refresh = useRefreshAssignments(cohortId);

  return useMutation({
    mutationFn: (request: AssignmentRequest) => createAssignment(cohortId, request),
    onSuccess: refresh,
  });
};
