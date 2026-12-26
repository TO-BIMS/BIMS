import { useMutation, useQueryClient } from '@tanstack/react-query';

import { publishCmsPost } from '@/api/cms';
import { cmsPostKeys } from '@/lib/query/query-key';

export const usePublishCmsPost = (postId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => publishCmsPost(postId),
    onSuccess: (post) => {
      queryClient.setQueryData(cmsPostKeys.detail(postId), post);
      return queryClient.invalidateQueries({ queryKey: cmsPostKeys.lists() });
    },
  });
};
