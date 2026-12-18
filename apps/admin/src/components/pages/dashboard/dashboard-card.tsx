import { cn } from '@repo/ui';
import type { ReactNode } from 'react';

type DashboardCardProps = {
  title: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
};

export const DashboardCard = ({ title, action, className, children }: DashboardCardProps) => (
  <section
    className={cn(
      'rounded-lg border border-border-divider bg-bg-surface p-24 shadow-[0_1px_2px_var(--color-shadow-card)]',
      className,
    )}
  >
    <header className="mb-16 flex flex-wrap items-center justify-between gap-8">
      <h2 className="font-heading text-16 font-bold text-text-primary">{title}</h2>
      {action}
    </header>
    {children}
  </section>
);
