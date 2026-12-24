import { useMutation } from '@tanstack/react-query';

import { setAdminPassword } from '@/api/admin-users';

export const useSetAdminPassword = (id: string) =>
  useMutation({ mutationFn: (newPassword: string) => setAdminPassword(id, { newPassword }) });
