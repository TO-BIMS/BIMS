import { Footer, SITE_ICONS } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';

import { DemoResetBanner, SiteHeader } from '@/components/ui';
import { Gtm } from '@/lib/analytics/gtm';
import { getMemberSession } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { meKeys } from '@/lib/query/query-key';
import { findMemberUser, toMe } from '@/lib/server/me';
import { Providers } from '@/providers/providers';

import './globals.css';

export const generateMetadata = (): Metadata => ({
  ...createPageMetadata({ isIndexable: false }),
  icons: SITE_ICONS,
  // 값이 없는 Preview는 Next.js 기본 주소를 쓴다
  ...(process.env.APP_BASE_URL && { metadataBase: new URL(process.env.APP_BASE_URL) }),
});

const RootLayout = async ({ children }: Readonly<{ children: ReactNode }>) => {
  // SPEC: WEB-00 현재 사용자는 헤더와 모든 page가 쓰므로 루트에서 한 번만 채운다(2026-12-18 PM 결정, #213)
  const session = await getMemberSession(await headers());
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: meKeys.all,
    // 비로그인은 클라이언트 meQueryOptions처럼 null
    queryFn: async () => (session ? toMe(await findMemberUser(session.user.id)) : null),
  });

  return (
    <html lang="ko">
      <Gtm />
      <body className="min-w-380">
        <div className="flex min-h-screen flex-col">
          <Providers>
            <HydrationBoundary state={dehydrate(queryClient)}>
              {/* 배너와 헤더는 스크롤해도 화면 위에 고정한다 (04번, 2026-12-21 PM 결정) */}
              <div className="sticky top-0 z-20">
                <DemoResetBanner />
                <SiteHeader />
              </div>
              <main className="flex-1 bg-bg-page">{children}</main>
            </HydrationBoundary>
          </Providers>
          <Footer />
        </div>
      </body>
    </html>
  );
};

export default RootLayout;
