import { useQuery } from '@tanstack/react-query';

import { isNotFoundError } from '@/api/core';
import { postDetailQueryOptions } from '@/lib/query/query-options/board';

export const usePost = (postId: string) =>
  useQuery({
    ...postDetailQueryOptions(postId),
    // 없는 글·숨긴 글은 다시 시도해도 결과가 같다
    retry: (failureCount, error) => !isNotFoundError(error) && failureCount < 1,
  });
