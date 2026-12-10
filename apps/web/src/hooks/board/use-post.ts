import { useQuery } from '@tanstack/react-query';

import { postDetailQueryOptions } from '@/api/board';
import { isNotFoundError } from '@/api/core';

export const usePost = (postId: string) =>
  useQuery({
    ...postDetailQueryOptions(postId),
    // 없는 글·숨긴 글은 다시 시도해도 결과가 같다
    retry: (failureCount, error) => !isNotFoundError(error) && failureCount < 1,
  });
