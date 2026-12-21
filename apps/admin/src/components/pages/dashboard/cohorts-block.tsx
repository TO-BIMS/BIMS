'use client';

import { ErrorState } from '@/components/ui';
import { useCohortsBlock, useTodayBlock } from '@/hooks/dashboard';

import { BlockLoading } from './block-loading';
import { DashboardCard } from './dashboard-card';
import { InProgressCohortCard } from './in-progress-cohort-card';
import { RecruitingCohortCard } from './recruiting-cohort-card';

export const CohortsBlock = () => {
  const { data, isPending, isError, error, refetch } = useCohortsBlock();
  // 팀 프로젝트 기간인지는 금일 출결 요약에만 있어 기수 id로 찾아 쓴다
  const { data: todayBlock } = useTodayBlock();

  if (isPending || isError) {
    return (
      <DashboardCard title="기수 요약">
        {isPending ? (
          <BlockLoading />
        ) : (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        )}
      </DashboardCard>
    );
  }

  return (
    <>
      {data.cohorts.map((monitor) => {
        const { id, status } = monitor.cohort;
        if (status !== 'IN_PROGRESS') return <RecruitingCohortCard key={id} monitor={monitor} />;

        const todayCohort = todayBlock?.cohorts.find((cohort) => cohort.cohortId === id);
        return (
          <InProgressCohortCard
            key={id}
            monitor={monitor}
            criteria={data.criteria}
            isTeamProject={todayCohort?.isTeamProject ?? false}
          />
        );
      })}
    </>
  );
};
