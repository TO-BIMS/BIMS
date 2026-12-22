import { cn } from '@repo/ui';

import type { ScheduleSample } from './schedule-samples';

const TONE_CLASSES = {
  class: 'border-text-primary bg-bg-surface text-text-primary',
  brand: 'border-transparent bg-bg-brand text-text-link',
  fe: 'border-transparent bg-badge-fe text-text-primary',
  be: 'border-transparent bg-badge-be text-text-primary',
  leave: 'border-transparent bg-status-success-bg text-status-success-text',
  canceled: 'border-transparent bg-status-error-bg text-status-error-fg',
  holiday: 'border-transparent bg-bg-page text-text-body',
} as const;

type ScheduleItemProps = {
  schedule: ScheduleSample;
  /** 없으면 누를 수 없는 항목으로 그린다 */
  onClick?: () => void;
};

/** 달력 칸 안의 일정 하나 */
export const ScheduleItem = ({ schedule, onClick }: ScheduleItemProps) => {
  const className = cn(
    'block w-full rounded-sm border-1 px-8 py-4 text-left text-13 leading-[18px] font-bold',
    TONE_CLASSES[schedule.tone],
  );

  if (!onClick) return <span className={className}>{schedule.label}</span>;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        className,
        'hover:opacity-80 focus-visible:outline-2 focus-visible:outline-border-brand',
      )}
    >
      {schedule.label}
    </button>
  );
};
