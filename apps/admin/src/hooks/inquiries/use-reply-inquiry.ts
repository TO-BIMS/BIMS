import { useMutation, useQueryClient } from '@tanstack/react-query';

import { replyInquiry } from '@/api/inquiries';
import { inquiryKeys } from '@/lib/query/query-key';
import type { ReplyInquiryRequest } from '@/lib/schema/inquiries';

export const useReplyInquiry = (inquiryId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: ReplyInquiryRequest) => replyInquiry(inquiryId, request),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: inquiryKeys.detail(inquiryId) }),
        queryClient.invalidateQueries({ queryKey: inquiryKeys.lists() }),
      ]),
  });
};
