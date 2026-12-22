import { useMutation, useQueryClient } from '@tanstack/react-query';

import { withdraw } from '@/api/me';
import { meKeys } from '@/lib/query/query-key';
import { clearExpiredMe } from '@/lib/utils/auth';

export const useWithdraw = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: withdraw,
    onSuccess: () => {
      queryClient.setQueryData(meKeys.all, null);
    },
    onError: (error) => clearExpiredMe(queryClient, error),
  });
};
