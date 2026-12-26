import { queryOptions } from '@tanstack/react-query';

import { getBanners } from '@/api/banners';
import { bannerKeys } from '@/lib/query/query-key';

export const bannerListQueryOptions = () =>
  queryOptions({
    queryKey: bannerKeys.all,
    queryFn: getBanners,
  });
