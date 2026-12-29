import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { MyPage } from '@/components/pages/me';
import { getMemberSession } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { meKeys } from '@/lib/query/query-key';
import { findMemberUser, toMe } from '@/lib/server/me';

export const generateMetadata = (): Metadata =>
  createPageMetadata({ title: '마이페이지', isIndexable: false });

const MyPagePage = async () => {
  // proxy.ts는 쿠키만 본다. 세션이 만료되고 쿠키만 남은 경우를 여기서 막는다
  const session = await getMemberSession(await headers());
  if (!session) redirect('/login?returnTo=/mypage');

  // SPEC: 10 PM 결정(2026-12-29) 다른 화면에서 이동해 와도 최신 회원 정보를 보여 준다.
  // 루트 layout은 화면을 이동할 때 다시 조회하지 않는다.
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: meKeys.all,
    queryFn: async () => toMe(await findMemberUser(session.user.id)),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PageContainer width={896}>
        <MyPage />
      </PageContainer>
    </HydrationBoundary>
  );
};

export default MyPagePage;
