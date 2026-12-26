import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createCohort } from '@/api/cohorts';
import { cohortKeys, courseKeys, dashboardKeys, scheduleKeys } from '@/lib/query/query-key';

export const useCreateCohort = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCohort,
    // 과정의 기수 수, 자동 수업 일정, 대시보드도 함께 바뀐다
    onSuccess: () => {
      for (const { all } of [cohortKeys, courseKeys, scheduleKeys, dashboardKeys]) {
        void queryClient.invalidateQueries({ queryKey: all });
      }
    },
  });
};
