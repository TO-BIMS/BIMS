import { useQuery } from '@tanstack/react-query';

import { bannerListQueryOptions } from '@/lib/query/query-options/banners';

export const useBanners = () => useQuery(bannerListQueryOptions());
