import { DashboardCard, RatioProgress } from '@/components/ui';
import type { CohortMonitorDetail } from '@/lib/schema/cohort-detail';

type CompletionLinkingCardProps = Pick<CohortMonitorDetail, 'completion' | 'linking'>;

/** 진행 중에는 수료와 인증, 모집 중에는 인증만, 종료 뒤에는 수료만 보인다 */
export const CompletionLinkingCard = ({ completion, linking }: CompletionLinkingCardProps) => {
  // 수업일이 아직 없으면 met이 null이다
  const met = completion?.met ?? null;
  const labels = [met !== null && '수료', linking && '인증'].filter(Boolean);
  if (labels.length === 0) return null;

  return (
    <DashboardCard title={`${labels.join(' · ')} 현황`}>
      <div className="flex flex-col gap-16">
        {completion && met !== null && (
          <div>
            <RatioProgress count={met} total={completion.total} label="수료 기준 충족" />
          </div>
        )}
        {linking && (
          <div>
            <RatioProgress
              count={linking.linked}
              total={linking.total}
              label="인증 완료"
              barClassName="bg-action-primary"
            />
          </div>
        )}
      </div>
    </DashboardCard>
  );
};
