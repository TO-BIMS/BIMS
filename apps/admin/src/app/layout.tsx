import { SITE_ICONS } from '@repo/ui';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { DemoResetBanner } from '@/components/ui';
import { createPageMetadata } from '@/lib/metadata';
import { Providers } from '@/providers/providers';

import './globals.css';

export const generateMetadata = (): Metadata => ({
  ...createPageMetadata(),
  icons: SITE_ICONS,
});

const RootLayout = ({ children }: Readonly<{ children: ReactNode }>) => (
  <html lang="ko">
    <body className="min-w-1200">
      <DemoResetBanner />
      <Providers>
        <main>{children}</main>
      </Providers>
    </body>
  </html>
);

export default RootLayout;
