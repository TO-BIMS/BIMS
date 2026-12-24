import { useQuery } from '@tanstack/react-query';

import { commentListQueryOptions } from '@/lib/query/query-options/board';
import type { AdminCommentListQuery } from '@/lib/schema/board';

export const useComments = (query: AdminCommentListQuery) =>
  useQuery(commentListQueryOptions(query));
