import { useMutation, useQueryClient } from '@tanstack/react-query';

import { linkInvite } from '@/api/invites';
import { meKeys } from '@/lib/query/query-key';
import type { LinkInviteRequest } from '@/lib/schema/invites';

export const useLinkInvite = (code: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: LinkInviteRequest) => linkInvite(code, request),
    // 새 기수 뱃지를 다시 불러온다. 끝나기를 기다리지 않고 완료 화면을 먼저 보여 준다
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: meKeys.all });
    },
  });
};
