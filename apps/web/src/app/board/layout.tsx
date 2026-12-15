import type { ReactNode } from 'react';

import { BanBanner } from '@/components/pages/board';

// SPEC: 화면설계서 WEB-07·08 "본문 컨테이너 1200px (최대 너비 TBD, 제안 값)"의 제안 값을 따른다
const BoardLayout = ({ children }: Readonly<{ children: ReactNode }>) => (
  <div className="min-h-screen bg-bg-page">
    <main className="mx-auto w-full max-w-1200 px-20 py-24 sm:py-40">
      <BanBanner />
      {children}
    </main>
  </div>
);

export default BoardLayout;
