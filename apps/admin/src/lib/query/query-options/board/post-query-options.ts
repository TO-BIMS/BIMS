import { queryOptions } from '@tanstack/react-query';

import { getPost, getPosts } from '@/api/board';
import { postKeys } from '@/lib/query/query-key';
import type { AdminPostListQuery } from '@/lib/schema/board';

export const postListQueryOptions = (query: AdminPostListQuery) =>
  queryOptions({
    queryKey: postKeys.list(query),
    queryFn: () => getPosts(query),
  });

export const postDetailQueryOptions = (postId: string) =>
  queryOptions({
    queryKey: postKeys.detail(postId),
    queryFn: () => getPost(postId),
  });
