import { useQuery } from '@tanstack/react-query';

import { bannerListQueryOptions } from '@/lib/query/query-options/cms';

export const useBanners = () => useQuery(bannerListQueryOptions());
