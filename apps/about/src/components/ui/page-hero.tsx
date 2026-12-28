import { cn, PageContainer } from '@repo/ui';
import type { ReactNode } from 'react';

export type PageHeroProps = {
  title: string;
  description?: ReactNode;
  /** 위아래 여백이 다른 화면에서 쓴다 */
  bgClassName?: string;
  children: ReactNode;
};

/** 페이지 맨 위의 제목, 설명, 카드 구역 (ABT-02~04) */
export const PageHero = ({ title, description, bgClassName, children }: PageHeroProps) => (
  <PageContainer
    width={1600}
    bgClassName={cn('bg-bg-brand px-20 py-80 md:py-140', bgClassName)}
    className="flex flex-col gap-28 md:gap-56"
  >
    <div className="flex flex-col gap-14 break-keep md:gap-24">
      <h1 className="font-ibm-plex text-36 leading-[48px] font-bold text-text-primary md:text-80 md:leading-[100px]">
        {title}
      </h1>
      {description && (
        <p className="text-16 leading-[26px] text-text-secondary md:text-20 md:leading-[32px]">
          {description}
        </p>
      )}
    </div>
    {children}
  </PageContainer>
);
