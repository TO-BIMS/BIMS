import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createSchedule } from '@/api/schedules';
import { scheduleKeys } from '@/lib/query/query-key';
import type { CreateScheduleRequest } from '@/lib/schema/schedules';

export const useCreateSchedule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateScheduleRequest) => createSchedule(request),
    // 반복은 다른 달에도, 기수 일정은 주요 일정에도 보이므로 일정 목록을 모두 다시 불러온다
    onSuccess: () => queryClient.invalidateQueries({ queryKey: scheduleKeys.all }),
  });
};
