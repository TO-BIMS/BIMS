import { queryOptions } from '@tanstack/react-query';

import { getComments } from '@/api/board';
import { commentKeys } from '@/lib/query/query-key';
import type { AdminCommentListQuery } from '@/lib/schema/board';

export const commentListQueryOptions = (query: AdminCommentListQuery) =>
  queryOptions({
    queryKey: commentKeys.list(query),
    queryFn: () => getComments(query),
  });
