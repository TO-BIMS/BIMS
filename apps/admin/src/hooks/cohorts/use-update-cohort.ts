import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateCohort } from '@/api/cohorts';
import { cohortDetailKeys, cohortKeys, dashboardKeys, scheduleKeys } from '@/lib/query/query-key';
import type { UpdateCohortRequest } from '@/lib/schema/cohorts';

export const useUpdateCohort = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateCohortRequest) => updateCohort(id, request),
    // 자동 수업 일정과 대시보드의 진행 중 기수, 기수 상세도 함께 바뀐다
    onSuccess: () => {
      for (const { all } of [cohortKeys, cohortDetailKeys, scheduleKeys, dashboardKeys]) {
        void queryClient.invalidateQueries({ queryKey: all });
      }
    },
  });
};
