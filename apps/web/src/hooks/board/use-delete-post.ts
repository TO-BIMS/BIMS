import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useCurrentUser } from '@/hooks/auth';
import { postKeys } from '@/lib/query/query-key';
import { deleteMockPost } from '@/mocks/board';

export const useDeletePost = (postId: string) => {
  const queryClient = useQueryClient();
  const { canWrite } = useCurrentUser();

  return useMutation({
    mutationFn: () => {
      if (!canWrite) throw new Error('글을 삭제할 수 없는 상태입니다.');
      return deleteMockPost(postId);
    },
    // 상세 캐시는 지우지 않는다: 아직 떠 있는 상세 화면이 다시 요청해 404가 깜빡이는 것을 막는다
    onSuccess: () => queryClient.invalidateQueries({ queryKey: postKeys.list() }),
  });
};
