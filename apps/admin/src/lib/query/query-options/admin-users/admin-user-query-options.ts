import { queryOptions } from '@tanstack/react-query';

import { getAdminUserOptions } from '@/api/admin-users';
import { adminUserKeys } from '@/lib/query/query-key';

export const adminUserOptionsQueryOptions = () =>
  queryOptions({ queryKey: adminUserKeys.options(), queryFn: getAdminUserOptions });
