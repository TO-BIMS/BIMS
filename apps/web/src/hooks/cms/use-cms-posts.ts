import { useQuery } from '@tanstack/react-query';

import { cmsPostListQueryOptions } from '@/lib/query/query-options/cms';
import type { CmsPostCard } from '@/lib/schema/cms';

export const useCmsPosts = (type: CmsPostCard['type'], page: number, q?: string) =>
  useQuery(cmsPostListQueryOptions(type, page, q));
