import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createPost } from '@/api/board';
import { postKeys } from '@/lib/query/query-key';

export const useCreatePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPost,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: postKeys.lists() }),
  });
};
