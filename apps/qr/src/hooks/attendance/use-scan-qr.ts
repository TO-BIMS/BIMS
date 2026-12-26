import { useMutation, useQueryClient } from '@tanstack/react-query';

import { scanQr } from '@/api/attendance';
import { ANALYTICS_EVENTS, trackEvent } from '@/lib/analytics';
import { qrKeys } from '@/lib/query/query-key';

export const useScanQr = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: scanQr,
    onSuccess: () => trackEvent(ANALYTICS_EVENTS.QR_SCAN),
    // 응답만 끊기고 기록은 됐을 수 있어 실패해도 다시 불러온다. 결과 안내가 늦지 않게 기다리지는 않는다
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: qrKeys.me });
    },
  });
};
