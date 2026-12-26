import { cva, type VariantProps } from 'class-variance-authority';
import type { ReactNode } from 'react';

import { cn } from '../lib/cn';

const badgeStyles = cva('inline-flex shrink-0 items-center font-bold whitespace-nowrap', {
  variants: {
    // 테두리 색. 선은 md·table에서만 그린다(outline은 항상, dark·과정 색은 투명이라 보이지 않는다)
    tone: {
      brand: 'border-action-secondary bg-bg-brand text-text-link',
      neutral: 'border-border-default bg-bg-page text-text-body',
      outline: 'border-1 border-border-default bg-bg-surface text-text-body',
      dark: 'border-transparent bg-bg-dark-card text-action-secondary',
      fe: 'border-transparent bg-badge-fe text-text-primary',
      be: 'border-transparent bg-badge-be text-text-primary',
      ai: 'border-transparent bg-badge-ai text-text-primary',
      present:
        'border-attendance-present-border bg-attendance-present-bg text-attendance-present-text',
      success:
        'border-attendance-present-border bg-attendance-present-bg text-attendance-present-text',
      warning: 'border-status-warning-border bg-status-warning-bg text-status-warning-fg',
      caution: 'border-status-caution-border bg-status-caution-bg text-status-caution-fg',
      error: 'border-status-error-border bg-status-error-bg text-status-error-fg',
    },
    size: {
      sm: 'h-24 rounded-[4px] px-9 text-12',
      md: 'h-28 rounded-sm border-1 px-10 text-13',
      // 목록 표의 상태. 글자 수와 상관없이 너비가 같다
      table: 'h-28 w-72 justify-center rounded-sm border-1 text-13',
    },
  },
  defaultVariants: { tone: 'neutral', size: 'sm' },
});

export type BadgeProps = VariantProps<typeof badgeStyles> & {
  children: ReactNode;
  className?: string;
};

/** 상태·과정 배지 (Figma components "Badge"). 상태 이름을 어떤 tone으로 보일지는 쓰는 앱이 정한다 */
export const Badge = ({ tone, size, className, children }: BadgeProps) => (
  <span className={cn(badgeStyles({ tone, size }), className)}>{children}</span>
);
