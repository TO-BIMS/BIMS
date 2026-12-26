import type { ReactNode } from 'react';

type HomeSectionTitleProps = {
  eyebrow: string;
  title: string;
  /** 오른쪽 "전체 보기" 같은 링크 */
  action?: ReactNode;
};

export const HomeSectionTitle = ({ eyebrow, title, action }: HomeSectionTitleProps) => (
  <div className="flex items-end justify-between gap-16">
    <div>
      <p className="text-14 leading-[20px] font-bold text-text-link">{eyebrow}</p>
      <h2 className="mt-8 text-22 leading-[32px] font-bold text-text-primary md:text-30 md:leading-[44px]">
        {title}
      </h2>
    </div>
    {action}
  </div>
);
