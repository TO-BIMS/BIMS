import { queryOptions } from '@tanstack/react-query';

import { getPosts } from '@/api/board';
import { postKeys } from '@/lib/query/query-key';
import type { AdminPostListQuery } from '@/lib/schema/board';

export const postListQueryOptions = (query: AdminPostListQuery) =>
  queryOptions({
    queryKey: postKeys.list(query),
    queryFn: () => getPosts(query),
  });
