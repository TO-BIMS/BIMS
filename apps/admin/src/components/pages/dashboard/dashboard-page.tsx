import type { AdminRole } from '@repo/db/constants';
import type { IsoDate } from '@repo/db/schemas';
import { PageContainer } from '@repo/ui';

import { formatDotDateWithWeekday } from '@/lib/utils/date';

import { CohortsBlock } from './cohorts-block';
import { PendingBlock } from './pending-block';
import { StudentsBlock } from './students-block';
import { SystemBlock } from './system-block';
import { TodaySummaryBlock } from './today-summary-block';
import { WeekBlock } from './week-block';

type DashboardPageProps = {
  /** 로그인하지 않았으면 undefined */
  role: AdminRole | undefined;
  /** 오늘(KST). 서버 시각으로 정한다 */
  today: IsoDate;
};

export const DashboardPage = ({ role, today }: DashboardPageProps) => (
  <PageContainer
    variant="admin"
    bgClassName="min-h-screen bg-bg-page"
    className="flex flex-col gap-24"
  >
    <header className="flex items-center justify-between">
      <h1 className="font-heading text-24 font-bold text-text-primary">대시보드</h1>
      <p className="text-14 text-text-secondary">{formatDotDateWithWeekday(today)}</p>
    </header>

    <div className="grid grid-cols-3 gap-16">
      <TodaySummaryBlock className="col-span-2" />
      <PendingBlock />
    </div>

    <CohortsBlock />

    {/* 역할에 맞지 않는 블록은 그리지 않아 API도 부르지 않는다 (15번) */}
    <div className="grid grid-cols-3 gap-16">
      <WeekBlock today={today} />
      {(role === 'super_admin' || role === 'admin') && <StudentsBlock />}
      {role === 'super_admin' && <SystemBlock />}
    </div>
  </PageContainer>
);
