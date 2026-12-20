import type { ReactNode } from 'react';

import { BanBanner } from '@/components/pages/board';

// SPEC: 화면설계서 WEB-07·08 "본문 컨테이너 1200px (최대 너비 TBD, 제안 값)"의 제안 값을 따른다
// 현재 사용자 prefetch와 배경은 루트 layout이 맡는다(WEB-00, 2026-12-18 PM 결정)
const BoardLayout = ({ children }: Readonly<{ children: ReactNode }>) => (
  <>
    <div className="mx-auto w-full max-w-568 md:max-w-1200">
      <BanBanner />
    </div>
    {children}
  </>
);

export default BoardLayout;
