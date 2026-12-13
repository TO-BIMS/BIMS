import { queryOptions } from '@tanstack/react-query';

import { getPost } from '@/api/board';
import { postKeys } from '@/lib/query/query-key';

export const postDetailQueryOptions = (postId: string) =>
  queryOptions({
    queryKey: postKeys.detail(postId),
    queryFn: () => getPost(postId),
  });
