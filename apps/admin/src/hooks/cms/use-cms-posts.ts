import { useQuery } from '@tanstack/react-query';

import { cmsPostListQueryOptions } from '@/lib/query/query-options/cms';
import type { AdminCmsPostListQuery } from '@/lib/schema/cms';

export const useCmsPosts = (query: AdminCmsPostListQuery) =>
  useQuery(cmsPostListQueryOptions(query));
