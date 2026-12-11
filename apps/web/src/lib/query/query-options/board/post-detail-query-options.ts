import { queryOptions } from '@tanstack/react-query';

import { postKeys } from '@/lib/query/query-key';
import { getMockPost } from '@/mocks/board';

/** 서버 prefetch(page.tsx)와 usePost가 같은 키·요청을 쓰도록 공유한다 */
export const postDetailQueryOptions = (postId: string) =>
  queryOptions({
    queryKey: postKeys.detail(postId),
    queryFn: () => getMockPost(postId),
  });
