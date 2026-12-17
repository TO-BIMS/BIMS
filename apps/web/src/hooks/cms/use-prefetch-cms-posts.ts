import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { cmsPostListQueryOptions } from '@/lib/query/query-options/cms';
import type { CmsPostCard } from '@/lib/schema/cms';

/** 지금 쪽을 보고 있으면 같은 검색어의 다음 쪽을 미리 받아 둔다 */
export const usePrefetchCmsPosts = (
  type: CmsPostCard['type'],
  page: number,
  totalPages: number,
  q?: string,
) => {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (page >= totalPages) return;
    void queryClient.prefetchQuery(cmsPostListQueryOptions(type, page + 1, q));
  }, [queryClient, type, page, totalPages, q]);
};
