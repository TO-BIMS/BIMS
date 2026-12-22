import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteSchedule } from '@/api/schedules';
import { scheduleKeys } from '@/lib/query/query-key';
import type { ScheduleScopeQuery } from '@/lib/schema/schedules';

export const useDeleteSchedule = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (scope: ScheduleScopeQuery['scope']) => deleteSchedule(id, scope),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: scheduleKeys.all }),
  });
};
