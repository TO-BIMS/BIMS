import { SITE_ICONS } from '@repo/ui';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { Gtm } from '@/lib/analytics/gtm';
import { createPageMetadata } from '@/lib/metadata';

import './globals.css';

export const generateMetadata = (): Metadata => ({
  ...createPageMetadata(),
  icons: SITE_ICONS,
  // 값이 없는 Preview는 Next.js 기본 주소를 쓴다
  ...(process.env.ABOUT_BASE_URL && { metadataBase: new URL(process.env.ABOUT_BASE_URL) }),
});

// 정적(SSG) 홍보 사이트: 데이터 fetching이 없어 Provider를 두지 않는다.
const RootLayout = ({ children }: Readonly<{ children: ReactNode }>) => (
  <html lang="ko">
    <Gtm />
    <body className="min-w-380">
      <main>{children}</main>
    </body>
  </html>
);

export default RootLayout;
