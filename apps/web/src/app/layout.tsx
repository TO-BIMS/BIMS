import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { DemoResetBanner } from '@/components/ui';
import { Gtm } from '@/lib/analytics/gtm';
import { Providers } from '@/providers/providers';

import './globals.css';

export const metadata: Metadata = {
  title: 'BIMS Web (T/O Camp)',
};

const RootLayout = ({ children }: Readonly<{ children: ReactNode }>) => (
  <html lang="ko">
    <Gtm />
    <body>
      <DemoResetBanner />
      <Providers>{children}</Providers>
    </body>
  </html>
);

export default RootLayout;
