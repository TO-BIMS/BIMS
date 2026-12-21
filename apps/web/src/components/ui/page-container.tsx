import { cn } from '@repo/ui';
import type { ReactNode } from 'react';

const WIDTH_CLASSES = {
  1200: 'md:max-w-1200',
  896: 'md:max-w-896',
  760: 'md:max-w-760',
};

type PageContainerProps = {
  /** md(800px) 이상에서 본문 최대 너비 */
  width?: keyof typeof WIDTH_CLASSES;
  /** 본문 영역(최대 너비를 가진 안쪽 div)에 더할 클래스 */
  className?: string;
  /** 화면 끝까지 칠할 배경색 클래스. 여백을 맡은 바깥 div에 붙는다 (예: bg-bg-sidebar) */
  bgClassName?: string;
  children: ReactNode;
};

/** 페이지 본문 여백과 너비 (frontend-guide "본문 여백", 2026-12-21 PM 결정) */
export const PageContainer = ({
  width = 1200,
  className,
  bgClassName,
  children,
}: PageContainerProps) => (
  <div className={cn('px-16 py-60 md:px-20 md:py-80', bgClassName)}>
    <div className={cn('mx-auto w-full max-w-568', WIDTH_CLASSES[width], className)}>
      {children}
    </div>
  </div>
);
