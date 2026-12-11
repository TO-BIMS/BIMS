import { useMutation } from '@tanstack/react-query';

import { createComment } from '@/api/board';
import { useCurrentUser } from '@/hooks/auth';

import { useInvalidateCommentChange } from './use-invalidate-comment-change';

export const useCreateComment = (postId: string) => {
  const { canWrite } = useCurrentUser();
  const invalidate = useInvalidateCommentChange(postId);

  return useMutation({
    mutationFn: async (content: string) => {
      if (!canWrite) throw new Error('댓글을 작성할 수 없는 상태입니다.');
      await createComment(postId, { content });
    },
    onSettled: invalidate,
  });
};
