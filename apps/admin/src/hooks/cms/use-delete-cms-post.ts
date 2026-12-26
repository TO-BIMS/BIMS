import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteCmsPost } from '@/api/cms';
import { cmsPostKeys } from '@/lib/query/query-key';

export const useDeleteCmsPost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: string) => deleteCmsPost(postId),
    // 다른 관리자가 먼저 지워 404가 나도 최신 목록을 보여 준다
    onSettled: () => queryClient.invalidateQueries({ queryKey: cmsPostKeys.lists() }),
  });
};
