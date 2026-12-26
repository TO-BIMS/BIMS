'use client';

import { buttonVariants, Icon } from '@repo/ui';
import Link from 'next/link';

import { CohortEditButton, CohortStatusBadge, DdayBadge } from '@/components/ui';
import { useCohortMonitor } from '@/hooks/cohort-detail';
import type { AdminCohortDetail } from '@/lib/schema/cohorts';

type CohortDetailHeaderProps = {
  cohort: AdminCohortDetail;
  canEdit: boolean;
  isSuperAdmin: boolean;
};

export const CohortDetailHeader = ({ cohort, canEdit, isSuperAdmin }: CohortDetailHeaderProps) => {
  const { data: monitor } = useCohortMonitor(cohort.id);

  return (
    <header className="flex items-end justify-between gap-24">
      <div className="flex min-w-0 flex-col items-start gap-16">
        <Link href="/cohorts" className={buttonVariants({ variant: 'link', className: 'text-15' })}>
          <Icon type="chevron-left" className="size-16" />
          기수 목록
        </Link>
        <div className="flex items-center gap-12">
          <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
            {cohort.name}
          </h1>
          <CohortStatusBadge status={cohort.status} />
          {monitor?.dday && <DdayBadge dday={monitor.dday} />}
        </div>
      </div>
      {canEdit && <CohortEditButton cohort={cohort} isSuperAdmin={isSuperAdmin} />}
    </header>
  );
};
