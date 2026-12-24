import { useQuery } from '@tanstack/react-query';

import { adminUserListQueryOptions } from '@/lib/query/query-options/admin-users';

export const useAdminUsers = () => useQuery(adminUserListQueryOptions());
