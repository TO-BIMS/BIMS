import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useCurrentUser } from '@/hooks/auth';
import { commentKeys } from '@/lib/query/query-key';
import { updateMockComment } from '@/mocks/board';

/** 내용만 바뀌고 댓글 수는 그대로이므로 댓글 목록만 새로 받는다 */
export const useEditComment = (postId: string) => {
  const queryClient = useQueryClient();
  const { canWrite } = useCurrentUser();

  return useMutation({
    mutationFn: ({ commentId, content }: { commentId: string; content: string }) => {
      if (!canWrite) throw new Error('댓글을 수정할 수 없는 상태입니다.');
      return updateMockComment(commentId, { content });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: commentKeys.list(postId) }),
  });
};
