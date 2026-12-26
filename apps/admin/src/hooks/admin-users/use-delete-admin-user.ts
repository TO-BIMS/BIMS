import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteAdminUser } from '@/api/admin-users';
import { adminUserKeys } from '@/lib/query/query-key';

export const useDeleteAdminUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAdminUser,
    // 목록을 기다리면 행이 먼저 사라져 화면이 완료 안내를 못 띄우므로 기다리지 않는다
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: adminUserKeys.all });
    },
  });
};
