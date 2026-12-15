import type { ReactNode } from 'react';

// SPEC: 화면설계서 "본문 컨테이너 1200px". 색은 Figma 디자인 토큰(@repo/tailwind-config)
const InterviewsLayout = ({ children }: Readonly<{ children: ReactNode }>) => (
  <div className="min-h-screen bg-bg-page">
    <main className="mx-auto w-full max-w-1200 px-20 py-24 sm:py-40">{children}</main>
  </div>
);

export default InterviewsLayout;
