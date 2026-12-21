import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateInquiryStatus } from '@/api/inquiries';
import { inquiryKeys } from '@/lib/query/query-key';
import type { UpdateInquiryStatusRequest } from '@/lib/schema/inquiries';

export const useUpdateInquiryStatus = (inquiryId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateInquiryStatusRequest) => updateInquiryStatus(inquiryId, request),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: inquiryKeys.detail(inquiryId) }),
        queryClient.invalidateQueries({ queryKey: inquiryKeys.lists() }),
      ]),
  });
};
