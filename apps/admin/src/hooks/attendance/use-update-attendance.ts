import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateAttendance } from '@/api/attendance';
import { attendanceKeys, dashboardKeys } from '@/lib/query/query-key';

export const useUpdateAttendance = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAttendance,
    // 대시보드에도 출결 인원과 미확인 건수가 나온다
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: attendanceKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
      ]),
  });
};
