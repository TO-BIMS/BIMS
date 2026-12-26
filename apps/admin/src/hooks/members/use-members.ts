import { useQuery } from '@tanstack/react-query';

import { memberListQueryOptions } from '@/lib/query/query-options/members';
import type { MemberListQuery } from '@/lib/schema/members';

export const useMembers = (query: MemberListQuery) => useQuery(memberListQueryOptions(query));
