'use client';

import { shouldRetryQuery } from '@repo/utils';
import { notifyManager, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState, type ReactNode } from 'react';

import { ApiError } from '@/api/core';

// 기본값(setTimeout)이면 isPending이 화면에 늦게 반영돼, 거의 동시에 두 번 누를 때 요청이 두 번 간다
notifyManager.setScheduler(queueMicrotask);

export const QueryProvider = ({ children }: { children: ReactNode }) => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({
          onError: (error, query) => {
            // 03번: proxy는 쿠키만 봐서 만료된 세션을 통과시키므로 여기서 로그인 화면으로 보낸다.
            // 이미 보고 있던 화면의 재조회는 보내지 않는다(작성 중인 내용이 사라진다)
            const isFirstLoad = query.state.data === undefined;
            if (isFirstLoad && error instanceof ApiError && error.status === 401) {
              window.location.assign('/login');
            }
          },
        }),
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            // SPEC: FE 가이드 3.2.1 PM 결정(2026-12-13) 재시도 판정은 @repo/utils shouldRetryQuery로 세 앱 공용
            retry: shouldRetryQuery,
          },
          mutations: {
            retry: 0,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === 'development' && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
};
