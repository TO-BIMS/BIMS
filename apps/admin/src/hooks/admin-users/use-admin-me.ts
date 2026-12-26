import { useQuery } from '@tanstack/react-query';

import { adminMeQueryOptions } from '@/lib/query/query-options/admin-users';

export const useAdminMe = () => useQuery(adminMeQueryOptions());
