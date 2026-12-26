import { Footer } from '@repo/ui';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';

import { DemoResetBanner, QrHeader } from '@/components/ui';
import { Gtm } from '@/lib/analytics/gtm';
import { getMemberSession } from '@/lib/auth';
import { getLoginUrl } from '@/lib/utils/auth';
import { Providers } from '@/providers/providers';

import './globals.css';

export const metadata: Metadata = {
  title: 'BIMS QR 출결',
};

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
