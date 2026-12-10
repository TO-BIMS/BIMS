import { postKeys } from '@/lib/query-key';

import { getPost } from './get-post';

/** 서버 prefetch(page.tsx)와 usePost가 같은 키·요청을 쓰도록 공유한다 */
export const postDetailQueryOptions = (postId: string) => ({
  queryKey: postKeys.detail(postId),
  queryFn: () => getPost(postId),
});
