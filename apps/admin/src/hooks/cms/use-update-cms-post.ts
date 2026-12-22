import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateCmsPost } from '@/api/cms';
import { cmsPostKeys } from '@/lib/query/query-key';
import type { UpdateCmsPostRequest } from '@/lib/schema/cms';

export const useUpdateCmsPost = (postId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateCmsPostRequest) => updateCmsPost(postId, request),
    onSuccess: (post) => {
      queryClient.setQueryData(cmsPostKeys.detail(postId), post);
      return queryClient.invalidateQueries({ queryKey: cmsPostKeys.lists() });
    },
  });
};
