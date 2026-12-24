import { useMutation } from '@tanstack/react-query';

import { updateAssignment } from '@/api/cohort-detail';
import type { AssignmentRequest } from '@/lib/schema/cohort-detail';

import { useRefreshAssignments } from './use-refresh-assignments';

export const useUpdateAssignment = (cohortId: string, id: string) => {
  const refresh = useRefreshAssignments(cohortId);

  return useMutation({
    mutationFn: (request: AssignmentRequest) => updateAssignment(id, request),
    onSuccess: refresh,
  });
};
