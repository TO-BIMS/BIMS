import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createBanner } from '@/api/banners';
import { bannerKeys } from '@/lib/query/query-key';
import type { BannerRequest } from '@/lib/schema/banners';

export const useCreateBanner = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: BannerRequest) => createBanner(request),
    // 다른 관리자가 먼저 8장을 채웠어도 최신 목록을 보여 준다
    onSettled: () => queryClient.invalidateQueries({ queryKey: bannerKeys.all }),
  });
};
