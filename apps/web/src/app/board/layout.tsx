import type { ReactNode } from 'react';

import { BanBanner } from '@/components/pages/board';

// SPEC: 화면설계서 WEB-07·08 "본문 컨테이너 1200px (최대 너비 TBD, 제안 값)"의 제안 값을 따른다
// 배경색은 Figma 디자인 hex(공용 색 토큰이 생기면 바꾼다)
const BoardLayout = ({ children }: Readonly<{ children: ReactNode }>) => (
  <div className="min-h-screen bg-[#EDF0F5]">
    <main className="mx-auto w-full max-w-1200 px-20 py-24 sm:py-40">
      <BanBanner />
      {children}
    </main>
  </div>
);

export default BoardLayout;
