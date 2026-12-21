'use client';

import { ErrorState } from '@/components/ui';
import { useTodayBlock } from '@/hooks/dashboard';
import { formatDotDateWithWeekday } from '@/lib/utils/date';

import { BlockLoading } from './block-loading';
import { DashboardCard } from './dashboard-card';
import { TodayCohortTable } from './today-cohort-table';
import { TodaySummaryTotal } from './today-summary-total';

export const TodaySummaryBlock = ({ className }: { className?: string }) => {
  const { data, isPending, isError, error, refetch } = useTodayBlock();

  const renderContent = () => {
    if (isPending) return <BlockLoading />;
    if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;
    if (data.cohorts.length === 0) {
      return <p className="text-14 text-text-secondary">진행 중인 기수가 없습니다.</p>;
    }

    return (
      <>
        {data.summary === null ? (
          <p className="mb-16 rounded-md bg-bg-subtle px-20 py-16 text-14 text-text-secondary">
            오늘 시작한 수업이 없습니다.
          </p>
        ) : (
          <TodaySummaryTotal summary={data.summary} cohortCount={data.cohorts.length} />
        )}
        <TodayCohortTable cohorts={data.cohorts} />
      </>
    );
  };

  return (
    <DashboardCard
      className={className}
      title="금일 출결 요약 · 진행 중 기수"
      action={
        data && (
          <span className="text-12 text-text-secondary">{formatDotDateWithWeekday(data.date)}</span>
        )
      }
    >
      {renderContent()}
    </DashboardCard>
  );
};
