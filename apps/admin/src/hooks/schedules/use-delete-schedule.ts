import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteSchedule } from '@/api/schedules';
import { cohortDetailKeys, scheduleKeys } from '@/lib/query/query-key';
import type { ScheduleScopeQuery } from '@/lib/schema/schedules';

export const useDeleteSchedule = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (scope: ScheduleScopeQuery['scope']) => deleteSchedule(id, scope),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: scheduleKeys.all }),
        // 기수 상세의 진도율·출석률·이번 주 일정도 수업 일정으로 계산한다 (19번)
        queryClient.invalidateQueries({ queryKey: cohortDetailKeys.all }),
      ]),
  });
};
