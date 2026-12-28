import type { ReactNode } from 'react';

type SubSectionProps = { title: string; label?: string; children: ReactNode };

/** 항목 안의 작은 제목과 내용 */
export const SubSection = ({ title, label, children }: SubSectionProps) => (
  <div className="flex flex-col gap-14 md:gap-20">
    <div className="flex flex-wrap items-center gap-x-10 md:gap-x-16">
      <h4 className="font-ibm-plex text-18 leading-[28px] font-bold text-text-primary md:text-24 md:leading-[36px]">
        {title}
      </h4>
      {label && (
        <p className="text-14 leading-[24px] font-bold text-brand-periwinkle-500 md:text-16 md:leading-[28px]">
          {label}
        </p>
      )}
    </div>
    {children}
  </div>
);
