import { useQuery } from '@tanstack/react-query';

import { postListQueryOptions } from '@/lib/query/query-options/board';

export const usePosts = (page: number) => useQuery(postListQueryOptions(page));
