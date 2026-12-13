import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deletePost } from '@/api/board';
import { postKeys } from '@/lib/query/query-key';

export const useDeletePost = (postId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deletePost(postId),
    // 상세 캐시는 지우지 않는다: 아직 떠 있는 상세 화면이 다시 요청해 404가 깜빡이는 것을 막는다
    onSuccess: () => queryClient.invalidateQueries({ queryKey: postKeys.lists() }),
  });
};
