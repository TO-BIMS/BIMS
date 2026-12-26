import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteComment } from '@/api/board';
import { boardKeys } from '@/lib/query/query-key';

export const useDeleteComment = (commentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteComment(commentId),
    // 다른 관리자가 먼저 지워 404가 나도 최신 목록을 보여 준다
    onSettled: () => queryClient.invalidateQueries({ queryKey: boardKeys.all }),
  });
};
