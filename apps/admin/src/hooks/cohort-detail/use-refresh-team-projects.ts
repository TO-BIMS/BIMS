import { useQueryClient } from '@tanstack/react-query';

import { cohortDetailKeys, dashboardKeys, scheduleKeys } from '@/lib/query/query-key';

/** 차수나 팀이 바뀌면 모니터링·대시보드의 진척과 주요 일정, 캘린더의 차수 시작·종료도 바뀐다 (19번) */
export const useRefreshTeamProjects = (cohortId: string) => {
  const queryClient = useQueryClient();

  return () => {
    for (const queryKey of [
      cohortDetailKeys.teamProjects(cohortId),
      cohortDetailKeys.monitor(cohortId),
      dashboardKeys.all,
      scheduleKeys.all,
    ]) {
      void queryClient.invalidateQueries({ queryKey });
    }
  };
};
