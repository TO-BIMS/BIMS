import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { Gtm } from '@/lib/analytics/gtm';

import './globals.css';

export const metadata: Metadata = {
  title: 'T/O',
};

// 정적(SSG) 홍보 사이트: 데이터 fetching이 없어 Provider를 두지 않는다.
const RootLayout = ({ children }: Readonly<{ children: ReactNode }>) => (
  <html lang="ko">
    <Gtm />
    <body className="min-w-380">
      <main className="px-16">{children}</main>
    </body>
  </html>
);

export default RootLayout;
