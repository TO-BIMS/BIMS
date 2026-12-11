import { useMutation } from '@tanstack/react-query';

import { useCurrentUser } from '@/hooks/auth';
import { createMockComment, syncMockCommentCount } from '@/mocks/board';

import { useInvalidateCommentChange } from './use-invalidate-comment-change';

export const useCreateComment = (postId: string) => {
  const { canWrite } = useCurrentUser();
  const invalidate = useInvalidateCommentChange(postId);

  return useMutation({
    mutationFn: async (content: string) => {
      if (!canWrite) throw new Error('댓글을 작성할 수 없는 상태입니다.');
      await createMockComment(postId, { content });
      await syncMockCommentCount(postId);
    },
    // 댓글 저장 뒤 commentCount 갱신만 실패해도 목록은 다시 받아야 한다
    onSettled: invalidate,
  });
};
