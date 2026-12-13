import { useQueryClient } from '@tanstack/react-query';

import { commentKeys, postKeys } from '@/lib/query/query-key';

/** 댓글 수가 바뀌는 작업 뒤 댓글 목록·글 상세·글 목록(댓글 수)을 새로 받는다 */
export const useInvalidateCommentChange = (postId: string) => {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: commentKeys.list(postId) }),
      queryClient.invalidateQueries({ queryKey: postKeys.detail(postId) }),
      queryClient.invalidateQueries({ queryKey: postKeys.lists() }),
    ]);
};
