import type { ComponentType, ReactNode } from 'react';

import { cn } from '../lib/cn';

type FilterTabsLinkProps = {
  href: string;
  className?: string;
  'aria-current'?: 'page';
  children: ReactNode;
};

export type FilterTabsItem = {
  label: string;
  href: string;
  /** 처리할 개수(예: 신고 2). 0이면 표시하지 않는다 */
  count?: number;
};

export type FilterTabsProps = {
  items: FilterTabsItem[];
  /** 지금 보고 있는 항목의 href */
  currentHref: string;
  /** 탭 묶음의 이름 (예: "게시판 관리 목록 종류") */
  ariaLabel: string;
  /** 링크를 그릴 컴포넌트. Next 앱은 next/link의 Link를 넘긴다. 없으면 <a> */
  linkComponent?: ComponentType<FilterTabsLinkProps> | 'a';
  className?: string;
};

/** 주소로 이동하는 알약 탭 (Figma "Filter Chip") */
export const FilterTabs = ({
  items,
  currentHref,
  ariaLabel,
  linkComponent: LinkComponent = 'a',
  className,
}: FilterTabsProps) => (
  <nav aria-label={ariaLabel} className={cn('flex flex-wrap gap-8', className)}>
    {items.map(({ label, href, count }) => {
      const isCurrent = href === currentHref;
      return (
        <LinkComponent
          key={href}
          href={href}
          aria-current={isCurrent ? 'page' : undefined}
          className={cn(
            'flex h-40 items-center gap-6 rounded-full border-1 px-16 text-14 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-brand',
            isCurrent
              ? 'border-action-dark bg-action-dark text-text-inverse'
              : 'border-border-default bg-bg-surface text-text-body hover:bg-bg-subtle',
          )}
        >
          {label}
          {count ? (
            <span className="flex h-20 min-w-20 items-center justify-center rounded-full bg-status-error-fg px-6 text-12 text-text-inverse">
              {count}
            </span>
          ) : null}
        </LinkComponent>
      );
    })}
  </nav>
);
