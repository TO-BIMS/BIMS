import { useMutation, useQueryClient } from '@tanstack/react-query';

import { reviewApplication } from '@/api/applications';
import { applicationKeys, dashboardKeys } from '@/lib/query/query-key';

export const useReviewApplication = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => reviewApplication(id),
    // 다시 조회하기 전에 또 누를 수 없게 응답을 바로 넣는다
    onSuccess: (application) => queryClient.setQueryData(applicationKeys.detail(id), application),
    // 다른 관리자가 먼저 처리해 409가 나도 최신 상태를 보여 준다. 대시보드는 메뉴 옆 숫자도 쓴다
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: applicationKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
      ]),
  });
};
