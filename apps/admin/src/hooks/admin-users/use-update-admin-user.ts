import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateAdminUser } from '@/api/admin-users';
import { adminUserKeys } from '@/lib/query/query-key';
import type { UpdateAdminUserRequest } from '@/lib/schema/admin-users';

export const useUpdateAdminUser = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateAdminUserRequest) => updateAdminUser(id, request),
    // 목록을 기다리면 지워진 계정(404)의 행이 먼저 사라져 화면이 안내를 못 띄우므로 기다리지 않는다
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: adminUserKeys.all });
    },
  });
};
