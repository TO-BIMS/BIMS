import { queryOptions } from '@tanstack/react-query';

import { getCmsPost, getCmsPosts } from '@/api/cms';
import { cmsPostKeys } from '@/lib/query/query-key';
import type { CmsPostCard } from '@/lib/schema/cms';

export const cmsPostListQueryOptions = (type: CmsPostCard['type'], page: number, q?: string) =>
  queryOptions({
    queryKey: cmsPostKeys.list(type, page, q),
    queryFn: () => getCmsPosts(type, page, q),
  });

export const cmsPostDetailQueryOptions = (postId: string) =>
  queryOptions({
    queryKey: cmsPostKeys.detail(postId),
    queryFn: () => getCmsPost(postId),
  });
