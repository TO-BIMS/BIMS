import { useQuery } from '@tanstack/react-query';

import { commentListQueryOptions } from '@/lib/query/query-options/board';

export const useComments = (postId: string) => useQuery(commentListQueryOptions(postId));
