import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { MessageCard, QrPage } from '@/components/pages/attendance';
import { getMemberSession } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { qrKeys } from '@/lib/query/query-key';
import { getQrMe } from '@/lib/server/attendance';
import { getLoginUrl } from '@/lib/utils/auth';

export const generateMetadata = (): Metadata => createPageMetadata('QR 출결');

const HomePage = async () => {
  const requestHeaders = await headers();
  const session = await getMemberSession(requestHeaders);
  const loginUrl = getLoginUrl();

  // proxy.ts는 쿠키만 본다. 세션이 만료되고 쿠키만 남은 경우를 여기서 막는다
  if (!session && loginUrl) redirect(loginUrl);
  if (!session) {
    return (
      <PageContainer>
        <MessageCard title="로그인이 필요합니다." />
      </PageContainer>
    );
  }

  // Route Handler와 같이 QR_BASE_URL이 없는 Preview는 요청 주소로 만든다
  const requestOrigin = `${requestHeaders.get('x-forwarded-proto') ?? 'http'}://${requestHeaders.get('host')}`;
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: qrKeys.me,
    queryFn: () => getQrMe(session.user.id, process.env.QR_BASE_URL || requestOrigin),
  });

  return (
    <PageContainer>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <QrPage webBaseUrl={process.env.APP_BASE_URL ?? ''} loginUrl={loginUrl} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default HomePage;
