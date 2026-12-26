import { cn } from '@repo/ui';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { COHORT_DETAIL_TAB_LABELS } from '@/lib/constants';

type CohortDetailTabsProps = {
  cohortId: string;
  tab: keyof typeof COHORT_DETAIL_TAB_LABELS;
  /** 탭 줄 오른쪽 버튼 */
  action?: ReactNode;
};

export const CohortDetailTabs = ({ cohortId, tab, action }: CohortDetailTabsProps) => (
  <div className="flex h-48 items-end justify-between border-b-1 border-border-default">
    <nav aria-label="기수 상세 탭" className="flex gap-28">
      {Object.entries(COHORT_DETAIL_TAB_LABELS).map(([value, label]) => (
        <Link
          key={value}
          href={`/cohorts/${cohortId}?tab=${value}`}
          // 탭을 눌러도 보던 높이를 유지한다
          scroll={false}
          aria-current={value === tab ? 'page' : undefined}
          className={cn(
            '-mb-1 border-b-2 px-4 pb-12 text-15 leading-[22px]',
            value === tab
              ? 'border-action-primary font-bold text-text-primary'
              : 'border-transparent text-text-secondary hover:text-text-primary',
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
    {action && <div className="pb-8">{action}</div>}
  </div>
);
