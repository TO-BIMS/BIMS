import { useQuery } from '@tanstack/react-query';

import { commentKeys } from '@/lib/query/query-key';
import { getComments } from '@/mocks/board';

export const useComments = (postId: string) =>
  useQuery({ queryKey: commentKeys.list(postId), queryFn: () => getComments(postId) });
