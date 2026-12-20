import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { DemoResetBanner } from '@/components/ui';
import { Gtm } from '@/lib/analytics/gtm';
import { Providers } from '@/providers/providers';

import './globals.css';

export const metadata: Metadata = {
  title: 'BIMS QR 출결',
};

const RootLayout = ({ children }: Readonly<{ children: ReactNode }>) => (
  <html lang="ko">
    <Gtm />
    <body className="min-w-400">
      <DemoResetBanner />
      <Providers>
        <main className="px-16 py-60 md:px-20 md:py-80">{children}</main>
      </Providers>
    </body>
  </html>
);

export default RootLayout;
