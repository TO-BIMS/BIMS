import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateInquiryStatus } from '@/api/inquiries';
import { dashboardKeys, inquiryKeys } from '@/lib/query/query-key';
import type { UpdateInquiryStatusRequest } from '@/lib/schema/inquiries';

export const useUpdateInquiryStatus = (inquiryId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateInquiryStatusRequest) => updateInquiryStatus(inquiryId, request),
    // 다른 관리자가 먼저 바꿔 409가 나도 최신 상태를 보여 준다
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: inquiryKeys.detail(inquiryId) }),
        queryClient.invalidateQueries({ queryKey: inquiryKeys.lists() }),
        // 메뉴 옆 숫자
        queryClient.invalidateQueries({ queryKey: dashboardKeys.pending() }),
      ]),
  });
};
