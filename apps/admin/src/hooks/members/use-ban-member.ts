import { useMutation, useQueryClient } from '@tanstack/react-query';

import { banMember } from '@/api/members';
import { boardKeys, memberKeys } from '@/lib/query/query-key';
import type { BanRequest } from '@/lib/schema/members';

export const useBanMember = (memberId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: BanRequest) => banMember(memberId, request),
    // 게시판 상세의 "회원 차단" 버튼과 회원 목록의 상태가 함께 바뀐다
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: boardKeys.all }),
        queryClient.invalidateQueries({ queryKey: memberKeys.all }),
      ]),
  });
};
