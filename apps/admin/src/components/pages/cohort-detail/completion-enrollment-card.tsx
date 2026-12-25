import { DashboardCard, RatioProgress } from '@/components/ui';
import type { CohortMonitorDetail } from '@/lib/schema/cohort-detail';

type CompletionEnrollmentCardProps = Pick<CohortMonitorDetail, 'completion' | 'enrollment'>;

/** 진행 중에는 수료와 수강 확정, 모집 중에는 수강 확정만, 종료 뒤에는 수료만 보인다 */
export const CompletionEnrollmentCard = ({
  completion,
  enrollment,
}: CompletionEnrollmentCardProps) => {
  // 수업일이 아직 없으면 met이 null이다
  const met = completion?.met ?? null;
  const labels = [met !== null && '수료', enrollment && '수강 확정'].filter(Boolean);
  if (labels.length === 0) return null;

  return (
    <DashboardCard title={`${labels.join(' · ')} 현황`}>
      <div className="flex flex-col gap-16">
        {completion && met !== null && (
          <div>
            <RatioProgress count={met} total={completion.total} label="수료 기준 충족" />
          </div>
        )}
        {enrollment && (
          <div>
            <RatioProgress
              count={enrollment.confirmed}
              total={enrollment.total}
              label="수강 확정"
              barClassName="bg-action-primary"
            />
          </div>
        )}
      </div>
    </DashboardCard>
  );
};
