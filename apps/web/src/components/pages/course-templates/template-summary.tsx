import { Icon, type IconProps } from '@repo/ui';
import type { ReactNode } from 'react';

import { DatePeriod } from '@/components/ui';
import type { CohortPage } from '@/lib/schema/courses';
import { formatClassTime } from '@/lib/utils/courses';

type SummaryItemProps = { icon: IconProps['type']; label: string; value: ReactNode };

const SummaryItem = ({ icon, label, value }: SummaryItemProps) => (
  <div className="border-action-secondary px-19 py-22 not-first:border-t-1 md:px-24 md:py-32 md:not-first:border-t-0 md:not-first:border-l-1">
    <dt className="font-ibm-plex text-22 leading-[33px] font-bold text-text-inverse md:text-30 md:leading-[45px]">
      <span className="mb-16 flex size-48 items-center justify-center rounded-md bg-bg-surface text-action-primary md:mb-20">
        <Icon type={icon} className="size-24" />
      </span>
      {label}
    </dt>
    <dd className="mt-4 text-21 leading-[30px] font-bold break-keep text-text-inverse">{value}</dd>
  </div>
);

export const TemplateSummary = ({ cohort }: { cohort: CohortPage }) => (
  <dl className="grid grid-cols-1 rounded-lg border-1 border-action-secondary bg-action-primary md:grid-cols-4">
    <SummaryItem
      icon="calendar"
      label="모집 기간"
      value={<DatePeriod start={cohort.recruitStartAt} end={cohort.recruitEndAt} />}
    />
    <SummaryItem
      icon="book"
      label="교육 기간"
      value={<DatePeriod start={cohort.startDate} end={cohort.endDate} />}
    />
    <SummaryItem icon="clock" label="수업 시간" value={formatClassTime(cohort.classTime)} />
    <SummaryItem icon="users" label="정원" value={`${cohort.capacity}명`} />
  </dl>
);
