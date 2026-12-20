import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { DemoResetBanner } from '@/components/ui';
import { Providers } from '@/providers/providers';

import './globals.css';

export const metadata: Metadata = {
  title: 'BIMS Admin',
};

const RootLayout = ({ children }: Readonly<{ children: ReactNode }>) => (
  <html lang="ko">
    <body className="min-w-1200">
      <DemoResetBanner />
      <Providers>
        <main className="px-32 py-40">{children}</main>
      </Providers>
    </body>
  </html>
);

export default RootLayout;
