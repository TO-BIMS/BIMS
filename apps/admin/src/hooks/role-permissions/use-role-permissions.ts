import { useQuery } from '@tanstack/react-query';

import { rolePermissionsQueryOptions } from '@/lib/query/query-options/role-permissions';

export const useRolePermissions = () => useQuery(rolePermissionsQueryOptions());
