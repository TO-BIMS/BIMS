import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateBanner } from '@/api/banners';
import { bannerKeys } from '@/lib/query/query-key';
import type { UpdateBannerRequest } from '@/lib/schema/banners';

export const useUpdateBanner = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ bannerId, request }: { bannerId: string; request: UpdateBannerRequest }) =>
      updateBanner(bannerId, request),
    // 다른 관리자가 먼저 바꿨거나 지웠어도 최신 목록을 보여 준다
    onSettled: () => queryClient.invalidateQueries({ queryKey: bannerKeys.all }),
  });
};
