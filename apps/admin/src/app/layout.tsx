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
    <body className="min-w-400">
      <DemoResetBanner />
      <Providers>
        <main className="px-16 py-40 md:px-32">{children}</main>
      </Providers>
    </body>
  </html>
);

export default RootLayout;
