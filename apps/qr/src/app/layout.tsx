import { Footer, SITE_ICONS } from '@repo/ui';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';

import { DemoResetBanner, QrHeader } from '@/components/ui';
import { Gtm } from '@/lib/analytics/gtm';
import { getMemberSession } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { getLoginUrl } from '@/lib/utils/auth';
import { Providers } from '@/providers/providers';

import './globals.css';

export const generateMetadata = (): Metadata => ({
  ...createPageMetadata(),
  icons: SITE_ICONS,
  // 값이 없는 Preview는 Next.js 기본 주소를 쓴다
  ...(process.env.QR_BASE_URL && { metadataBase: new URL(process.env.QR_BASE_URL) }),
});

const RootLayout = async ({ children }: Readonly<{ children: ReactNode }>) => {
  const session = await getMemberSession(await headers());
  const webBaseUrl = process.env.APP_BASE_URL ?? '';

  return (
    <html lang="ko">
      <Gtm />
      <body className="min-w-380">
        <div className="flex min-h-screen flex-col">
          <DemoResetBanner />
          <QrHeader
            nickname={session?.user.name}
            webBaseUrl={webBaseUrl}
            loginUrl={getLoginUrl()}
          />
          <Providers>
            <main className="flex-1 bg-bg-page">{children}</main>
          </Providers>
          <Footer webBaseUrl={webBaseUrl} />
        </div>
      </body>
    </html>
  );
};

export default RootLayout;
