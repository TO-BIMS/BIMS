import { useMutation, useQueryClient } from '@tanstack/react-query';

import { unbanMember } from '@/api/members';
import { boardKeys, memberKeys } from '@/lib/query/query-key';

export const useUnbanMember = (memberId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => unbanMember(memberId),
    // 게시판 상세의 "회원 차단" 버튼과 회원 목록의 상태가 함께 바뀐다
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: boardKeys.all }),
        queryClient.invalidateQueries({ queryKey: memberKeys.all }),
      ]),
  });
};
