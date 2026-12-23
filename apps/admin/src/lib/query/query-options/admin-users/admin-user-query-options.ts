import { queryOptions } from '@tanstack/react-query';

import { getAdminMe, getAdminUserOptions } from '@/api/admin-users';
import { adminUserKeys } from '@/lib/query/query-key';

export const adminMeQueryOptions = () =>
  queryOptions({ queryKey: adminUserKeys.me(), queryFn: getAdminMe });

export const adminUserOptionsQueryOptions = () =>
  queryOptions({ queryKey: adminUserKeys.options(), queryFn: getAdminUserOptions });
