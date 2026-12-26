import { useQueryClient } from '@tanstack/react-query';

import { cmsPostDetailQueryOptions } from '@/lib/query/query-options/cms';

/** 카드에 마우스를 올리거나 포커스하면 상세를 미리 받아 둔다 */
export const usePrefetchCmsPost = () => {
  const queryClient = useQueryClient();
  return (postId: string) => queryClient.prefetchQuery(cmsPostDetailQueryOptions(postId));
};
