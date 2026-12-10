import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createPost } from '@/api/board';
import { useCurrentUser } from '@/hooks/auth';
import { postKeys } from '@/lib/query-key';
import type { PostInput } from '@/types';

export const useCreatePost = () => {
  const queryClient = useQueryClient();
  const { author, canWrite } = useCurrentUser();

  return useMutation({
    mutationFn: (input: PostInput) => {
      if (!author || !canWrite) throw new Error('글을 작성할 수 없는 상태입니다.');
      return createPost(input, author);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: postKeys.list() }),
  });
};
