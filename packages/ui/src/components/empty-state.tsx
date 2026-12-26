import type { ReactNode } from 'react';

import { cn } from '../lib/cn';
import { Icon } from './icon';

export type EmptyStateProps = {
  /** 목록이 비었으면 document, 검색 결과가 없으면 search */
  icon?: 'document' | 'search';
  title: string;
  description?: string;
  /** 설명 아래 버튼·링크 */
  action?: ReactNode;
  className?: string;
};

/** 목록이 비었을 때의 카드 (Figma "Empty State"). 문구는 쓰는 화면이 넘긴다 */
export const EmptyState = ({
  icon = 'document',
  title,
  description,
  action,
  className,
}: EmptyStateProps) => (
  <div
    className={cn(
      'flex flex-col items-center rounded-lg border-1 border-border-default bg-bg-surface px-20 py-72 text-center',
      className,
    )}
  >
    <span className="flex size-64 items-center justify-center rounded-full bg-bg-brand text-action-primary">
      <Icon type={icon} className="size-28" />
    </span>
    <p className="mt-12 text-18 leading-[26px] font-bold text-text-primary">{title}</p>
    {description && (
      <p className="mt-12 text-15 leading-[22px] text-text-secondary">{description}</p>
    )}
    {action && <div className="mt-20">{action}</div>}
  </div>
);
