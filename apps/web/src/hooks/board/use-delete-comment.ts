import { useMutation } from '@tanstack/react-query';

import { deleteComment } from '@/api/board';

import { useInvalidateCommentChange } from './use-invalidate-comment-change';

export const useDeleteComment = (postId: string) => {
  const invalidate = useInvalidateCommentChange(postId);

  return useMutation({
    mutationFn: (commentId: string) => deleteComment(commentId),
    onSettled: invalidate,
  });
};
