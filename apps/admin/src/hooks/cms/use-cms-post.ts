import { useQuery } from '@tanstack/react-query';

import { cmsPostDetailQueryOptions } from '@/lib/query/query-options/cms';

export const useCmsPost = (postId: string) => useQuery(cmsPostDetailQueryOptions(postId));
