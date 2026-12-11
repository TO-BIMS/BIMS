import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createPost } from '@/api/board';
import { useCurrentUser } from '@/hooks/auth';
import { postKeys } from '@/lib/query/query-key';
import type { CreatePostRequest } from '@/lib/schema/board';

export const useCreatePost = () => {
  const queryClient = useQueryClient();
  const { canWrite } = useCurrentUser();

  return useMutation({
    mutationFn: (request: CreatePostRequest) => {
      if (!canWrite) throw new Error('글을 작성할 수 없는 상태입니다.');
      return createPost(request);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: postKeys.lists() }),
  });
};
