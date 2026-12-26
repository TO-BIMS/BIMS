import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cancelAcceptance } from '@/api/applications';
import { applicationKeys, dashboardKeys } from '@/lib/query/query-key';
import type { CancelAcceptanceRequest } from '@/lib/schema/applications';

export const useCancelAcceptance = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CancelAcceptanceRequest) => cancelAcceptance(id, body),
    // 그사이 학생이 수강을 확정해 409가 나도 최신 상태를 보여 준다
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: applicationKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
      ]),
  });
};
