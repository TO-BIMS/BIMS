import { useMutation, useQueryClient } from '@tanstack/react-query';

import { replyInquiry } from '@/api/inquiries';
import { dashboardKeys, inquiryKeys } from '@/lib/query/query-key';
import type { ReplyInquiryRequest } from '@/lib/schema/inquiries';

export const useReplyInquiry = (inquiryId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: ReplyInquiryRequest) => replyInquiry(inquiryId, request),
    onSuccess: ({ inquiry }) => {
      // 다시 조회하다 실패하면 보낸 뒤에도 작성 폼이 남으므로 응답을 바로 넣는다
      queryClient.setQueryData(inquiryKeys.detail(inquiryId), inquiry);
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: inquiryKeys.lists() }),
        // 메뉴 옆 숫자
        queryClient.invalidateQueries({ queryKey: dashboardKeys.pending() }),
      ]);
    },
    // 다른 관리자가 먼저 답변했으면(409) 그 답변을 보여 준다
    onError: () => queryClient.invalidateQueries({ queryKey: inquiryKeys.all }),
  });
};
