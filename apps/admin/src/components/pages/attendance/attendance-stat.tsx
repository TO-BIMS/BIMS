import { cn } from '@repo/ui';

const TONES = {
  success: {
    bar: 'border-status-success-text bg-status-success-bg',
    text: 'text-status-success-text',
  },
  warning: { bar: 'border-status-warning-fg bg-status-warning-bg', text: 'text-status-warning-fg' },
  error: { bar: 'border-status-error-fg bg-status-error-bg', text: 'text-status-error-fg' },
} as const;

type AttendanceStatProps = { label: string; count: number; tone: keyof typeof TONES };

/** 표 위의 인원 카드 하나 */
export const AttendanceStat = ({ label, count, tone }: AttendanceStatProps) => (
  <div className="flex items-center gap-12 rounded-lg border-1 border-border-default bg-bg-surface px-18 py-16">
    <span aria-hidden className={cn('h-36 w-10 rounded-full border-2', TONES[tone].bar)} />
    <dl>
      <dt className="text-13 leading-[18px] font-bold text-text-secondary">{label}</dt>
      <dd className="text-14 text-text-secondary">
        <span className={cn('font-heading text-26 leading-[36px] font-bold', TONES[tone].text)}>
          {count}
        </span>
        명
      </dd>
    </dl>
  </div>
);
