import { queryOptions } from '@tanstack/react-query';

import { getPost, getPosts } from '@/api/board';
import { postKeys } from '@/lib/query/query-key';

export const postListQueryOptions = (page: number) =>
  queryOptions({
    queryKey: postKeys.list(page),
    queryFn: () => getPosts(page),
  });

export const postDetailQueryOptions = (postId: string) =>
  queryOptions({
    queryKey: postKeys.detail(postId),
    queryFn: () => getPost(postId),
  });
