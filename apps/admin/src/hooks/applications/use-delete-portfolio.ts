import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deletePortfolio } from '@/api/applications';
import { applicationKeys } from '@/lib/query/query-key';

export const useDeletePortfolio = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deletePortfolio(id),
    // 목록의 표시는 바뀌지 않아 상세만 응답으로 바꾼다
    onSuccess: (application) => queryClient.setQueryData(applicationKeys.detail(id), application),
  });
};
