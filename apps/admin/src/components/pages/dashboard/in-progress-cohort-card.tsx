import type { CohortMonitor } from '@/lib/schema/cohort-detail';
import type { OperationSettings } from '@/lib/schema/settings';
import { getRiskCriteriaText } from '@/lib/utils/dashboard';

import { CohortCard } from './cohort-card';
import { CohortCardSection } from './cohort-card-section';
import { LearningMetrics } from './learning-metrics';
import { RatioProgress } from './ratio-progress';
import { RiskList } from './risk-list';

type InProgressCohortCardProps = {
  monitor: CohortMonitor;
  criteria: OperationSettings;
  isTeamProject: boolean;
};

export const InProgressCohortCard = ({
  monitor,
  criteria,
  isTeamProject,
}: InProgressCohortCardProps) => {
  const { cohort, risks, learning, completion } = monitor;

  return (
    <CohortCard
      monitor={monitor}
      status={isTeamProject ? '팀 프로젝트' : '수업 중'}
      statusTone="success"
      endDate={cohort.endDate}
      footer={`${getRiskCriteriaText(criteria)} (운영 설정값)`}
    >
      <CohortCardSection title="위험 신호">
        {risks !== null && <RiskList risks={risks} />}
      </CohortCardSection>
      <CohortCardSection title="학습 진행">
        {learning !== null && <LearningMetrics learning={learning} />}
      </CohortCardSection>
      <CohortCardSection title="수료 현황">
        {completion !== null && completion.met !== null && (
          <RatioProgress count={completion.met} total={completion.total} label="수료 기준 충족" />
        )}
      </CohortCardSection>
    </CohortCard>
  );
};
