import { useMutation } from '@tanstack/react-query';

import { getPortfolioUrl } from '@/api/applications';

/** 주소가 5분만 유효해서 캐시하지 않고 누를 때마다 받는다 */
export const usePortfolioUrl = (id: string) =>
  useMutation({ mutationFn: () => getPortfolioUrl(id) });
