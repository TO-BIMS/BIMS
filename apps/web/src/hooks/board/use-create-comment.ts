import { useMutation } from '@tanstack/react-query';

import { createComment } from '@/api/board';

import { useInvalidateCommentChange } from './use-invalidate-comment-change';

export const useCreateComment = (postId: string) => {
  const invalidate = useInvalidateCommentChange(postId);

  return useMutation({
    mutationFn: (content: string) => createComment(postId, { content }),
    onSettled: invalidate,
  });
};
