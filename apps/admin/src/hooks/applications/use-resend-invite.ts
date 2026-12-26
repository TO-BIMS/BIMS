import { useMutation, useQueryClient } from '@tanstack/react-query';

import { resendInvite } from '@/api/applications';
import { applicationKeys, dashboardKeys } from '@/lib/query/query-key';

export const useResendInvite = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => resendInvite(id),
    // 그사이 학생이 수강을 확정해 409가 나도 최신 상태를 보여 준다
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: applicationKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
      ]),
  });
};
