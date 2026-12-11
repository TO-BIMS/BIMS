import { queryOptions } from '@tanstack/react-query';

import { postKeys } from '@/lib/query/query-key';
import { getMockPosts } from '@/mocks/board';

export const postListQueryOptions = () =>
  queryOptions({
    queryKey: postKeys.list(),
    queryFn: getMockPosts,
  });
