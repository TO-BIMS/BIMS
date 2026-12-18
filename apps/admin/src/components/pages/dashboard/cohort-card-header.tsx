import { cn } from '@repo/ui';

import { CardLinkButton } from './card-link-button';
import { COURSE_BG_COLORS } from './cohort-chip';

type CohortCardHeaderProps = {
  courseCode: string;
  name: string;
  status: string;
  statusClassName: string;
  dday: string;
  isDdayUrgent: boolean;
  period: string;
};

export const CohortCardHeader = ({
  courseCode,
  name,
  status,
  statusClassName,
  dday,
  isDdayUrgent,
  period,
}: CohortCardHeaderProps) => (
  <header className="mb-16 flex flex-wrap items-center gap-8">
    <span
      className={cn(
        'flex size-28 items-center justify-center rounded-sm text-12 font-bold text-text-primary',
        COURSE_BG_COLORS[courseCode] ?? 'bg-base-100',
      )}
    >
      {courseCode}
    </span>
    <h3 className="font-heading text-16 font-bold text-text-primary">{name}</h3>
    {/* 모바일은 뱃지·기간을 둘째 줄로 내린다(시안 모바일) */}
    <div className="order-last flex w-full flex-wrap items-center gap-8 md:order-none md:w-auto">
      <span className={cn('rounded-sm px-8 py-2 text-12 font-bold', statusClassName)}>
        {status}
      </span>
      <span
        className={cn(
          'rounded-sm px-8 py-2 text-12 font-bold',
          isDdayUrgent
            ? 'bg-status-error-bg text-status-error-fg'
            : 'bg-bg-subtle text-text-secondary',
        )}
      >
        {dday}
      </span>
      <span className="text-12 text-text-secondary">{period}</span>
    </div>
    <span className="ml-auto">
      <CardLinkButton label="상세 보기" />
    </span>
  </header>
);
