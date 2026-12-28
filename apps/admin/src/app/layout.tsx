import { SITE_ICONS } from '@repo/ui';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { DemoResetBanner } from '@/components/ui';
import { createPageMetadata } from '@/lib/metadata';
import { Providers } from '@/providers/providers';

import './globals.css';

export const generateMetadata = (): Metadata => ({
  ...createPageMetadata(),
  icons: SITE_ICONS,
});

// 휴대폰에서도 PC 너비로 그려 100dvh인 왼쪽 메뉴가 화면을 채우게 한다. Next 기본값 initial-scale=1은 화면을 확대해 뺀다
export const viewport: Viewport = { width: 1200, initialScale: undefined };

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
