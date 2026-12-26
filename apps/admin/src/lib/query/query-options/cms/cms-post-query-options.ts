import { queryOptions } from '@tanstack/react-query';

import { getCmsPost, getCmsPosts } from '@/api/cms';
import { cmsPostKeys } from '@/lib/query/query-key';
import type { AdminCmsPostListQuery } from '@/lib/schema/cms';

export const cmsPostListQueryOptions = (query: AdminCmsPostListQuery) =>
  queryOptions({
    queryKey: cmsPostKeys.list(query),
    queryFn: () => getCmsPosts(query),
  });

export const cmsPostDetailQueryOptions = (postId: string) =>
  queryOptions({
    queryKey: cmsPostKeys.detail(postId),
    queryFn: () => getCmsPost(postId),
  });
