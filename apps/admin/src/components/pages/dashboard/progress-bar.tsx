import { cn } from '@repo/ui';

type ProgressBarProps = {
  /** 퍼센트. 접수율처럼 100을 넘으면 가득 찬 막대로 그린다 */
  value: number;
  className?: string;
};

export const ProgressBar = ({ value, className = 'bg-action-primary' }: ProgressBarProps) => (
  <div className="h-6 w-full overflow-hidden rounded-full bg-border-divider">
    <div
      className={cn('h-full rounded-full', className)}
      style={{ width: `${Math.min(value, 100)}%` }}
    />
  </div>
);
