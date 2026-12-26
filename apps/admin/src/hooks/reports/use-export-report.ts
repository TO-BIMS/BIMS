import { useMutation, useQueryClient } from '@tanstack/react-query';

import { exportReport } from '@/api/reports';
import { reportExportKeys } from '@/lib/query/query-key';
import { downloadFile } from '@/lib/utils/file';

export const useExportReport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: exportReport,
    onSuccess: ({ file, fileName }) => downloadFile(file, fileName),
    // 응답을 받지 못해도 서버에는 기록이 남았을 수 있다
    onSettled: () => queryClient.invalidateQueries({ queryKey: reportExportKeys.all }),
  });
};
