import { queryOptions } from '@tanstack/react-query';

import { commentKeys } from '@/lib/query/query-key';
import { getMockComments } from '@/mocks/board';

export const commentListQueryOptions = (postId: string) =>
  queryOptions({
    queryKey: commentKeys.list(postId),
    queryFn: () => getMockComments(postId),
  });
