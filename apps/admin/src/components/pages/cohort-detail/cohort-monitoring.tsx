'use client';

import type { IsoDate } from '@repo/db/schemas';

import {
  BlockLoading,
  DashboardCard,
  ErrorState,
  LearningMetrics,
  RiskList,
} from '@/components/ui';
import { useCohortMonitor } from '@/hooks/cohort-detail';
import { getRiskCriteriaText } from '@/lib/utils/dashboard';

import { CompletionEnrollmentCard } from './completion-enrollment-card';
import { MonthlyAttendanceChart } from './monthly-attendance-chart';
import { RecruitmentCard } from './recruitment-card';
import { TodayAttendanceCard } from './today-attendance-card';
import { WeekScheduleCard } from './week-schedule-card';

type CohortMonitoringProps = {
  cohortId: string;
  /** 서버가 정한 오늘(KST) */
  today: IsoDate;
};

/** 기수 상태에 해당하지 않는 항목은 서버가 null로 보내므로 그리지 않는다 (19번) */
export const CohortMonitoring = ({ cohortId, today }: CohortMonitoringProps) => {
  const { data, error, isPending, refetch } = useCohortMonitor(cohortId);

  if (isPending) return <BlockLoading />;
  if (!data) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  return (
    <>
      <div className="grid grid-cols-3 gap-16">
        {data.today && <TodayAttendanceCard today={data.today} />}
        {data.week && (
          <WeekScheduleCard
            items={data.week}
            today={today}
            // 모집 중 기수는 카드가 둘뿐이라 이번 주 일정이 두 칸을 쓴다
            className={data.today ? undefined : 'col-span-2'}
          />
        )}
        {data.risks && (
          <DashboardCard title="위험 신호">
            <RiskList risks={data.risks} />
            <p className="mt-16 text-12 leading-[18px] text-text-secondary">
              {getRiskCriteriaText(data.criteria)} (운영 설정값)
            </p>
          </DashboardCard>
        )}
        {data.monthlyAttendance && (
          <DashboardCard title="월별 출석률">
            <MonthlyAttendanceChart months={data.monthlyAttendance} />
          </DashboardCard>
        )}
        {data.learning && (
          <DashboardCard title="학습 진행">
            <LearningMetrics learning={data.learning} />
          </DashboardCard>
        )}
        <CompletionEnrollmentCard completion={data.completion} enrollment={data.enrollment} />
      </div>
      {data.recruitment && <RecruitmentCard recruitment={data.recruitment} />}
    </>
  );
};
