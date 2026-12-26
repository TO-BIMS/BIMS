import { queryOptions } from '@tanstack/react-query';

import { getBanners } from '@/api/cms';
import { bannerKeys } from '@/lib/query/query-key';

export const bannerListQueryOptions = () =>
  queryOptions({
    queryKey: bannerKeys.list(),
    queryFn: getBanners,
  });
