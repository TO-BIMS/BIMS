import { queryOptions } from '@tanstack/react-query';

import { getComments } from '@/api/board';
import { commentKeys } from '@/lib/query/query-key';

export const commentListQueryOptions = (postId: string) =>
  queryOptions({
    queryKey: commentKeys.list(postId),
    queryFn: () => getComments(postId),
  });
