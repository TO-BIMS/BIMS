import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteBanner } from '@/api/banners';
import { bannerKeys } from '@/lib/query/query-key';

export const useDeleteBanner = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bannerId: string) => deleteBanner(bannerId),
    // 다른 관리자가 먼저 지워 404가 나도 최신 목록을 보여 준다
    onSettled: () => queryClient.invalidateQueries({ queryKey: bannerKeys.all }),
  });
};
