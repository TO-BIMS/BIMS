import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createSchedule } from '@/api/schedules';
import { cohortDetailKeys, scheduleKeys } from '@/lib/query/query-key';
import type { CreateScheduleRequest } from '@/lib/schema/schedules';

export const useCreateSchedule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateScheduleRequest) => createSchedule(request),
    // 반복은 다른 달에도, 기수 일정은 주요 일정에도 보이므로 일정 목록을 모두 다시 불러온다
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: scheduleKeys.all }),
        // 기수 상세의 진도율·출석률·이번 주 일정도 수업 일정으로 계산한다 (19번)
        queryClient.invalidateQueries({ queryKey: cohortDetailKeys.all }),
      ]),
  });
};
