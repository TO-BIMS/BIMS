import { cn } from '@repo/ui';
import type { ReactNode } from 'react';

type ListTableProps = { children: ReactNode; className?: string };

/** 목록 표의 바깥 상자, 머리글, 첫 칸 왼쪽 여백. 나머지 칸의 여백과 너비는 각 표가 정한다 */
export const ListTable = ({ children, className }: ListTableProps) => (
  <div
    className={cn(
      'overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface',
      className,
    )}
  >
    <table className="w-full table-fixed text-left text-14 text-text-body [&_thead]:bg-bg-subtle [&_thead]:text-13 [&_thead]:text-text-secondary [&_tr>:first-child]:pl-20">
      {children}
    </table>
  </div>
);
