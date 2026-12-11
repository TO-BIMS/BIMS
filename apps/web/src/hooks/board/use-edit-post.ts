import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updatePost } from '@/api/board';
import { useCurrentUser } from '@/hooks/auth';
import { postKeys } from '@/lib/query/query-key';
import type { UpdatePostRequest } from '@/lib/schema/board';

export const useEditPost = (postId: string) => {
  const queryClient = useQueryClient();
  const { canWrite } = useCurrentUser();

  return useMutation({
    mutationFn: (request: UpdatePostRequest) => {
      if (!canWrite) throw new Error('글을 수정할 수 없는 상태입니다.');
      return updatePost(postId, request);
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: postKeys.detail(postId) }),
        queryClient.invalidateQueries({ queryKey: postKeys.lists() }),
      ]),
  });
};
