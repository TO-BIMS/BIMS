import { queryOptions } from '@tanstack/react-query';

import { getAdminMe, getAdminUserOptions, getAdminUsers } from '@/api/admin-users';
import { adminUserKeys } from '@/lib/query/query-key';

export const adminUserListQueryOptions = () =>
  queryOptions({ queryKey: adminUserKeys.list(), queryFn: getAdminUsers });

export const adminMeQueryOptions = () =>
  queryOptions({ queryKey: adminUserKeys.me(), queryFn: getAdminMe });

export const adminUserOptionsQueryOptions = () =>
  queryOptions({ queryKey: adminUserKeys.options(), queryFn: getAdminUserOptions });
