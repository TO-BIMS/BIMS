import { useMutation, useQueryClient } from '@tanstack/react-query';

import { hideCmsPost } from '@/api/cms';
import { cmsPostKeys } from '@/lib/query/query-key';

export const useHideCmsPost = (postId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => hideCmsPost(postId),
    onSuccess: (post) => {
      queryClient.setQueryData(cmsPostKeys.detail(postId), post);
      return queryClient.invalidateQueries({ queryKey: cmsPostKeys.lists() });
    },
  });
};
