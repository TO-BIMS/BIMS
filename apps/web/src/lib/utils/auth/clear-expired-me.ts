import type { QueryClient } from '@tanstack/react-query';

import { ApiError } from '@/api/core';
import { meKeys } from '@/lib/query/query-key';

/** 세션이 끊겨 401이 오면 비로그인으로 바꾼다. 마이페이지는 회원이 없으면 로그인 화면으로 보낸다 */
export const clearExpiredMe = (queryClient: QueryClient, error: Error) => {
  if (error instanceof ApiError && error.status === 401) {
    queryClient.setQueryData(meKeys.all, null);
  }
};
