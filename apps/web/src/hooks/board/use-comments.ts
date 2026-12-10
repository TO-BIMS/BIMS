import { useQuery } from '@tanstack/react-query';

import { getComments } from '@/api/board';
import { commentKeys } from '@/lib/query-key';

export const useComments = (postId: string) =>
  useQuery({ queryKey: commentKeys.list(postId), queryFn: () => getComments(postId) });
