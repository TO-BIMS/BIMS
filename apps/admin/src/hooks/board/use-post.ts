import { useQuery } from '@tanstack/react-query';

import { postDetailQueryOptions } from '@/lib/query/query-options/board';

export const usePost = (postId: string) => useQuery(postDetailQueryOptions(postId));
