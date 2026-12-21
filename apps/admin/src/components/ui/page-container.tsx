import { cn } from '@repo/ui';
import type { ReactNode } from 'react';

/** 페이지 본문 여백 (frontend-guide "본문 여백", 2026-12-21 PM 결정) */
export const PageContainer = ({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) => <div className={cn('px-32 py-40', className)}>{children}</div>;
