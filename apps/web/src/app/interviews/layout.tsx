import type { ReactNode } from 'react';

// SPEC: 화면설계서 "본문 컨테이너 1200px". 배경은 루트 layout이 깐다(WEB-00)
const InterviewsLayout = ({ children }: Readonly<{ children: ReactNode }>) => (
  <main className="mx-auto w-full max-w-1200 px-20 py-24 sm:py-40">{children}</main>
);

export default InterviewsLayout;
