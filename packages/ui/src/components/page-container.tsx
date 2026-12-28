import { cva, type VariantProps } from 'class-variance-authority';
import type { ReactNode } from 'react';

import { cn } from '../lib/cn';

// 바깥 div: 상하·좌우 여백 (frontend-guide "본문 여백", 2026-12-22 PM 결정)
const outerStyles = cva('', {
  variants: {
    variant: {
      common: 'px-16 py-60 md:px-20 md:py-80',
      // admin은 모바일을 지원하지 않아 md: 클래스를 넣지 않는다
      admin: 'px-32 py-40',
    },
  },
  defaultVariants: { variant: 'common' },
});

// 안쪽 div: 본문 최대 너비. width는 common에서만 쓴다
const innerStyles = cva('', {
  variants: {
    variant: { common: 'mx-auto w-full max-w-568', admin: 'mx-auto w-full max-w-1200' },
    width: { 1600: '', 1200: '', 896: '', 760: '' },
  },
  compoundVariants: [
    { variant: 'common', width: 1600, class: 'md:max-w-1600' },
    { variant: 'common', width: 1200, class: 'md:max-w-1200' },
    { variant: 'common', width: 896, class: 'md:max-w-896' },
    { variant: 'common', width: 760, class: 'md:max-w-760' },
  ],
  defaultVariants: { variant: 'common', width: 1200 },
});

export type PageContainerProps = VariantProps<typeof innerStyles> & {
  /** 본문 영역(안쪽 div)에 더할 클래스. 구역 간격 등 */
  className?: string;
  /** 여백을 맡은 바깥 div에 더할 클래스. 화면 끝까지 칠할 배경 등 (예: bg-bg-sidebar) */
  bgClassName?: string;
  children: ReactNode;
};

/** 페이지 본문 여백과 너비. 감싸는 곳은 AGENTS.md "페이지 본문 감싸기" */
export const PageContainer = ({
  variant,
  width,
  className,
  bgClassName,
  children,
}: PageContainerProps) => (
  <div className={cn(outerStyles({ variant }), bgClassName)}>
    <div className={cn(innerStyles({ variant, width }), className)}>{children}</div>
  </div>
);
