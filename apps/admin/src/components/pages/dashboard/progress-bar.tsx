import { cn } from '@repo/ui';

type ProgressBarProps = {
  /** 0~100 */
  value: number;
  className?: string;
};

export const ProgressBar = ({ value, className = 'bg-action-primary' }: ProgressBarProps) => (
  <div className="h-6 w-full overflow-hidden rounded-full bg-base-100">
    <div className={cn('h-full rounded-full', className)} style={{ width: `${value}%` }} />
  </div>
);
