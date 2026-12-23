import { useMutation, useQueryClient } from '@tanstack/react-query';

import { banMember } from '@/api/members';
import { boardKeys } from '@/lib/query/query-key';
import type { BanRequest } from '@/lib/schema/members';

export const useBanMember = (memberId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: BanRequest) => banMember(memberId, request),
    // 밴한 작성자에게는 "작성자 밴"을 숨기므로 목록의 작성자 상태를 새로 받는다
    onSettled: () => queryClient.invalidateQueries({ queryKey: boardKeys.all }),
  });
};
