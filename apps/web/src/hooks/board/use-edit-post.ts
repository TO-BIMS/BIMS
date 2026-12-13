import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updatePost } from '@/api/board';
import { postKeys } from '@/lib/query/query-key';
import type { UpdatePostRequest } from '@/lib/schema/board';

export const useEditPost = (postId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdatePostRequest) => updatePost(postId, request),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: postKeys.detail(postId) }),
        queryClient.invalidateQueries({ queryKey: postKeys.lists() }),
      ]),
  });
};
