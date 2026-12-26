import { useQuery } from '@tanstack/react-query';

import { postListQueryOptions } from '@/lib/query/query-options/board';
import type { AdminPostListQuery } from '@/lib/schema/board';

export const usePosts = (query: AdminPostListQuery) => useQuery(postListQueryOptions(query));
