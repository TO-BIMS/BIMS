import { useQuery } from '@tanstack/react-query';

import { adminUserOptionsQueryOptions } from '@/lib/query/query-options/admin-users';

export const useAdminUserOptions = () => useQuery(adminUserOptionsQueryOptions());
