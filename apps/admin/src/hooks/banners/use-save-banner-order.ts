import { useMutation, useQueryClient } from '@tanstack/react-query';

import { saveBannerOrder } from '@/api/banners';
import { bannerKeys } from '@/lib/query/query-key';

export const useSaveBannerOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ids: string[]) => saveBannerOrder(ids),
    // 실패하면 서버에 저장된 순서로 되돌린다
    onSettled: () => queryClient.invalidateQueries({ queryKey: bannerKeys.all }),
  });
};
