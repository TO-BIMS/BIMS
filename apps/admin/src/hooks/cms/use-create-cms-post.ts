import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createCmsPost } from '@/api/cms';
import { cmsPostKeys } from '@/lib/query/query-key';
import type { CreateCmsPostRequest } from '@/lib/schema/cms';

export const useCreateCmsPost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateCmsPostRequest) => createCmsPost(request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cmsPostKeys.lists() }),
  });
};
