import { queryOptions } from '@tanstack/react-query';

import { ApiError } from '@/api/core';
import { getMe } from '@/api/me';
import { meKeys } from '@/lib/query/query-key';
import type { Me } from '@/lib/schema/me';

/** 현재 회원(GET /api/me). 비로그인(401)은 에러가 아니라 null로 다룬다 */
export const meQueryOptions = () =>
  queryOptions({
    queryKey: meKeys.all,
    queryFn: async (): Promise<Me | null> => {
      try {
        return await getMe();
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null;
        throw error;
      }
    },
    retry: false,
  });
