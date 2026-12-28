import { cn, PageContainer } from '@repo/ui';
import type { ReactNode } from 'react';

import { TableOfContents } from './table-of-contents';

export type ContentGroup = {
  id: string;
  title: string;
  description?: string;
  items: {
    id: string;
    title: string;
    /** 제목 옆의 작은 글자 */
    label?: string;
    description?: string;
    content: ReactNode;
  }[];
};

// 목차로 이동했을 때 고정된 헤더와 접힌 목차에 제목이 가리지 않게 한다
const SCROLL_MARGIN_CLASS = 'scroll-mt-152 md:scroll-mt-176 min-[1280px]:scroll-mt-128';

/** 목차와 번호가 붙은 본문 (ABT-02·03). 묶음마다 배경이 번갈아 바뀐다 */
export const SectionedContent = ({ groups }: { groups: ContentGroup[] }) => (
  <div className="relative bg-bg-surface pt-20 min-[1280px]:pt-0">
    <TableOfContents
      groups={groups.map((group) => ({
        id: group.id,
        title: group.title,
        items: group.items.map((item) => ({ id: item.id, title: item.title })),
      }))}
    />
    {groups.map((group, groupIndex) => (
      <PageContainer
        key={group.id}
        width={1600}
        bgClassName={cn(
          'px-20 pt-60 pb-20 md:pt-120 md:pb-60',
          groupIndex === 0 && 'pt-40',
          groupIndex === groups.length - 1 && 'pb-40',
          groupIndex % 2 === 1 && 'bg-bg-brand',
        )}
        className="break-keep min-[1280px]:pl-[360px]"
      >
        <h2
          id={group.id}
          className={cn(
            'font-ibm-plex text-30 leading-[40px] font-bold text-text-primary md:text-46 md:leading-[64px]',
            SCROLL_MARGIN_CLASS,
          )}
        >
          {group.title}
        </h2>
        {group.description && (
          <p className="mt-8 text-16 leading-[26px] text-text-secondary md:text-20 md:leading-[32px]">
            {group.description}
          </p>
        )}
        {group.items.map((item, itemIndex) => (
          <section
            key={item.id}
            className="flex flex-col gap-24 border-t-2 border-border-brand-subtle pt-30 pb-40 first-of-type:border-t-0 first-of-type:pt-40 md:gap-28 md:pt-50 md:pb-60 md:first-of-type:pt-80"
          >
            <div className="flex flex-col gap-8 md:gap-10">
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-12">
                <h3
                  id={item.id}
                  className={cn(
                    'font-ibm-plex text-22 leading-[32px] font-bold text-text-primary md:text-30 md:leading-[42px]',
                    SCROLL_MARGIN_CLASS,
                  )}
                >
                  {itemIndex + 1}. {item.title}
                </h3>
                {item.label && (
                  <p className="text-14 leading-[24px] font-bold text-brand-periwinkle-500 md:text-16 md:leading-[28px]">
                    {item.label}
                  </p>
                )}
              </div>
              {item.description && (
                <p className="text-16 leading-[26px] text-text-secondary md:text-20 md:leading-[32px]">
                  {item.description}
                </p>
              )}
            </div>
            {item.content}
          </section>
        ))}
      </PageContainer>
    ))}
  </div>
);
