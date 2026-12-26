import { queryOptions } from '@tanstack/react-query';

import { getRolePermissions } from '@/api/role-permissions';
import { rolePermissionKeys } from '@/lib/query/query-key';

export const rolePermissionsQueryOptions = () =>
  queryOptions({ queryKey: rolePermissionKeys.all, queryFn: getRolePermissions });
