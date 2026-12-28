import { cn } from '@repo/ui';
import type { ReactNode } from 'react';

const TONE_CLASS = {
  white: 'border-border-brand-subtle bg-bg-surface text-text-secondary',
  soft: 'border-border-brand-subtle bg-brand-lavender-200 text-text-primary',
  brand: 'border-border-brand bg-action-primary text-text-inverse',
};

export type CardProps = {
  tone?: keyof typeof TONE_CLASS;
  className?: string;
  children: ReactNode;
};

/** 소개 사이트 카드 상자. 안의 글자 색은 tone을 따른다 */
export const Card = ({ tone = 'white', className, children }: CardProps) => (
  <div
    className={cn(
      'rounded-[20px] border-1 px-20 py-24 text-14 leading-[24px] break-keep shadow-[0_4px_16px_rgb(0_0_41/0.08)] md:rounded-[28px] md:px-36 md:pt-36 md:pb-38 md:text-16 md:leading-[28px]',
      TONE_CLASS[tone],
      className,
    )}
  >
    {children}
  </div>
);
