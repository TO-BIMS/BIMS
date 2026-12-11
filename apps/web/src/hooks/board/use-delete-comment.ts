import { useMutation } from '@tanstack/react-query';

import { useCurrentUser } from '@/hooks/auth';
import { deleteMockComment, syncMockCommentCount } from '@/mocks/board';

import { useInvalidateCommentChange } from './use-invalidate-comment-change';

export const useDeleteComment = (postId: string) => {
  const { canWrite } = useCurrentUser();
  const invalidate = useInvalidateCommentChange(postId);

  return useMutation({
    mutationFn: async (commentId: string) => {
      if (!canWrite) throw new Error('댓글을 삭제할 수 없는 상태입니다.');
      await deleteMockComment(commentId);
      await syncMockCommentCount(postId);
    },
    onSettled: invalidate,
  });
};
