import type { ReactNode } from 'react';

type AuthCardProps = { title: string; description: string; children: ReactNode };

/** 로그인·회원가입 카드. 헤더·푸터·로고는 공통 레이아웃(WEB-00)에서 붙인다 */
export const AuthCard = ({ title, description, children }: AuthCardProps) => (
  <main className="flex min-h-screen justify-center bg-bg-page px-20 py-40 md:py-60">
    <section className="h-fit w-full max-w-456 rounded-[20px] border-1 border-border-default bg-white px-20 py-32 md:px-32">
      <h1 className="text-center text-24 leading-[32px] font-bold text-text-primary">{title}</h1>
      <p className="mt-6 mb-24 text-center text-14 leading-[20px] text-text-secondary">
        {description}
      </p>
      {children}
    </section>
  </main>
);
