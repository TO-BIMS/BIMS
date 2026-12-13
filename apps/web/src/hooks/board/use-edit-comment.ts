import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateComment } from '@/api/board';
import { commentKeys } from '@/lib/query/query-key';

/** 내용만 바뀌고 댓글 수는 그대로이므로 댓글 목록만 새로 받는다 */
export const useEditComment = (postId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentId, content }: { commentId: string; content: string }) =>
      updateComment(commentId, { content }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: commentKeys.list(postId) }),
  });
};
