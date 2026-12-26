import { useQueryClient } from '@tanstack/react-query';

import { cohortDetailKeys, dashboardKeys } from '@/lib/query/query-key';

/** 과제나 제출이 바뀌면 과제 목록, 모니터링과 대시보드의 과제 제출률·미제출 과제도 바뀐다 (19번) */
export const useRefreshAssignments = (cohortId: string) => {
  const queryClient = useQueryClient();

  return () => {
    for (const queryKey of [
      cohortDetailKeys.assignments(cohortId),
      cohortDetailKeys.monitor(cohortId),
      dashboardKeys.all,
    ]) {
      void queryClient.invalidateQueries({ queryKey });
    }
  };
};
