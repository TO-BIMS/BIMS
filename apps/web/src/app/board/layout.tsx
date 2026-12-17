import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';

import { BanBanner } from '@/components/pages/board';
import { getMemberSession } from '@/lib/auth';
import { meKeys } from '@/lib/query/query-key';
import { findMemberUser, toMe } from '@/lib/server/me';

// SPEC: 화면설계서 WEB-07·08 "본문 컨테이너 1200px (최대 너비 TBD, 제안 값)"의 제안 값을 따른다
const BoardLayout = async ({ children }: Readonly<{ children: ReactNode }>) => {
  // 현재 사용자는 게시판의 모든 page가 쓰므로 여기서 한 번만 채운다(AGENTS.md "서버 prefetch")
  const session = await getMemberSession(await headers());
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: meKeys.all,
    // 비로그인은 클라이언트 meQueryOptions처럼 null
    queryFn: async () => (session ? toMe(await findMemberUser(session.user.id)) : null),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="min-h-screen bg-bg-page">
        <main className="mx-auto w-full max-w-1200 px-20 py-24 sm:py-40">
          <BanBanner />
          {children}
        </main>
      </div>
    </HydrationBoundary>
  );
};

export default BoardLayout;
