import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateSchedule } from '@/api/schedules';
import { scheduleKeys } from '@/lib/query/query-key';
import type { ScheduleScopeQuery, UpdateScheduleRequest } from '@/lib/schema/schedules';

type UpdateScheduleVariables = {
  request: UpdateScheduleRequest;
  scope: ScheduleScopeQuery['scope'];
};

export const useUpdateSchedule = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ request, scope }: UpdateScheduleVariables) => updateSchedule(id, request, scope),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: scheduleKeys.all }),
  });
};
