import { useMutation, useQueryClient } from '@tanstack/react-query';

import { approveReport, rejectReport } from '@/api/board';
import { boardKeys, dashboardKeys } from '@/lib/query/query-key';

export const useHandleReport = (reportId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (action: 'approve' | 'reject') =>
      action === 'approve' ? approveReport(reportId) : rejectReport(reportId),
    // 다른 관리자가 먼저 처리해 409가 나도 최신 목록과 대기 건수를 보여 준다
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: boardKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
      ]),
  });
};
