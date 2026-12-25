import { useMutation, useQueryClient } from '@tanstack/react-query';

import { rejectApplication } from '@/api/applications';
import { applicationKeys, dashboardKeys } from '@/lib/query/query-key';

export const useRejectApplication = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => rejectApplication(id),
    // 다른 관리자가 먼저 처리해 409가 나도 최신 상태를 보여 준다. 대시보드는 메뉴 옆 숫자도 쓴다
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: applicationKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
      ]),
  });
};
