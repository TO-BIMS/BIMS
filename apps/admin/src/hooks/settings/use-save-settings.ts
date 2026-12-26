import { useMutation, useQueryClient } from '@tanstack/react-query';

import { saveSettings } from '@/api/settings';
import { auditLogKeys, cohortDetailKeys, dashboardKeys, settingsKeys } from '@/lib/query/query-key';

export const useSaveSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveSettings,
    onSuccess: (saved) => {
      queryClient.setQueryData(settingsKeys.all, saved);
      // 위험 신호를 새 기준으로 다시 계산한 값과 새 감사 로그를 받는다
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
      queryClient.invalidateQueries({ queryKey: cohortDetailKeys.all });
      queryClient.invalidateQueries({ queryKey: auditLogKeys.all });
    },
  });
};
