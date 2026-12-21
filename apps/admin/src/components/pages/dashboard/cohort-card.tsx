import type { IsoDate } from '@repo/db/schemas';
import { Badge, cn, TrackMark, type BadgeProps } from '@repo/ui';
import type { ReactNode } from 'react';

import type { CohortMonitor } from '@/lib/schema/cohort-detail';
import { getDdayText } from '@/lib/utils/dashboard';
import { formatDotDate } from '@/lib/utils/date';

import { CardLinkButton } from './card-link-button';

const TOP_BORDER_COLORS = new Map([
  ['FE', 'border-t-badge-fe-strong'],
  ['BE', 'border-t-badge-be-strong'],
  ['AI', 'border-t-badge-ai-strong'],
]);

// 14일 이하로 남으면 빨강으로 강조한다(담당 팀원 결정)
const URGENT_DAYS = 14;

type CohortCardProps = {
  monitor: CohortMonitor;
  status: string;
  statusTone: BadgeProps['tone'];
  /** 카드 위에는 기간 대신 끝나는 날짜만 보인다(화면설계서 ADM-03) */
  endDate: IsoDate;
  /** CohortCardSection 세 칸 */
  children: ReactNode;
  footer?: string;
};

/** 수업 중·모집 중 카드가 함께 쓰는 틀 */
export const CohortCard = ({
  monitor: { cohort, dday },
  status,
  statusTone,
  endDate,
  children,
  footer,
}: CohortCardProps) => (
  <article
    className={cn(
      'rounded-lg border border-t-4 border-border-divider bg-bg-surface p-24',
      TOP_BORDER_COLORS.get(cohort.courseCode),
    )}
  >
    <header className="mb-16 flex items-center gap-8">
      <TrackMark code={cohort.courseCode} className="h-28 min-w-28 rounded-sm px-4 text-12" />
      <h3 className="font-heading text-16 font-bold text-text-primary">{cohort.name}</h3>
      <Badge tone={statusTone}>{status}</Badge>
      {dday !== null && (
        <Badge tone={dday.days <= URGENT_DAYS ? 'error' : 'neutral'}>{getDdayText(dday)}</Badge>
      )}
      <span className="mr-auto text-12 text-text-secondary">{formatDotDate(endDate)}</span>
      <CardLinkButton label="상세 보기" href={`/cohorts/${cohort.id}`} />
    </header>
    <div className="grid grid-cols-3 divide-x divide-border-divider">{children}</div>
    {footer && <p className="mt-16 text-12 text-text-secondary">{footer}</p>}
  </article>
);
