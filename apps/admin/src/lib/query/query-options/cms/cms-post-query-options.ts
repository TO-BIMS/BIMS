import { queryOptions } from '@tanstack/react-query';

import { getCmsPosts } from '@/api/cms';
import { cmsPostKeys } from '@/lib/query/query-key';
import type { AdminCmsPostListQuery } from '@/lib/schema/cms';

export const cmsPostListQueryOptions = (query: AdminCmsPostListQuery) =>
  queryOptions({
    queryKey: cmsPostKeys.list(query),
    queryFn: () => getCmsPosts(query),
  });
