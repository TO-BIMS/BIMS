import { useMutation, useQueryClient } from '@tanstack/react-query';

import { saveRolePermissions } from '@/api/role-permissions';
import { rolePermissionKeys } from '@/lib/query/query-key';

export const useSaveRolePermissions = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveRolePermissions,
    onSuccess: (saved) => queryClient.setQueryData(rolePermissionKeys.all, saved),
  });
};
