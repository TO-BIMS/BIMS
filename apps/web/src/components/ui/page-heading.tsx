import type { ReactNode } from 'react';

type PageHeadingProps = {
  /** 제목 위 영문 라벨 (예: COMMUNITY) */
  label: string;
  title: string;
  description?: ReactNode;
  className?: string;
};

/** 페이지 맨 위의 영문 라벨·제목·설명 */
export const PageHeading = ({ label, title, description, className }: PageHeadingProps) => (
  <div className={className}>
    <p className="mb-8 text-14 leading-[20px] font-bold text-text-link md:mb-10">{label}</p>
    <h1 className="font-ibm-plex text-25 leading-[33px] font-bold text-text-primary md:text-34 md:leading-[44px]">
      {title}
    </h1>
    {description && <p className="mt-6 text-16 leading-[24px] text-text-body">{description}</p>}
  </div>
);
