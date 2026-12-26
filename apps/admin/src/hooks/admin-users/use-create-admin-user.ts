import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createAdminUser } from '@/api/admin-users';
import { adminUserKeys } from '@/lib/query/query-key';

export const useCreateAdminUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAdminUser,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminUserKeys.all }),
  });
};
