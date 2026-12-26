import { queryOptions } from '@tanstack/react-query';

import { getMembers } from '@/api/members';
import { memberKeys } from '@/lib/query/query-key';
import type { MemberListQuery } from '@/lib/schema/members';

export const memberListQueryOptions = (query: MemberListQuery) =>
  queryOptions({
    queryKey: memberKeys.list(query),
    queryFn: () => getMembers(query),
  });
