import { RatioProgress } from '@/components/ui';
import type { CohortMonitor } from '@/lib/schema/cohort-detail';
import { toKstDate } from '@/lib/utils/date';

import { CohortCard } from './cohort-card';
import { CohortCardSection } from './cohort-card-section';
import { RecruitmentMetrics } from './recruitment-metrics';
import { WaitingApplications } from './waiting-applications';

export const RecruitingCohortCard = ({ monitor }: { monitor: CohortMonitor }) => {
  const { cohort, recruitment, enrollment } = monitor;
  const isOpen = cohort.recruitState === 'OPEN';

  return (
    <CohortCard
      monitor={monitor}
      status={isOpen ? '모집 중' : '모집 마감'}
      statusTone={isOpen ? 'brand' : 'neutral'}
      endDate={toKstDate(cohort.recruitEndAt)}
    >
      <CohortCardSection title="신청 검토 대기">
        {recruitment !== null && <WaitingApplications recruitment={recruitment} />}
      </CohortCardSection>
      <CohortCardSection title="모집 파이프라인">
        {recruitment !== null && <RecruitmentMetrics recruitment={recruitment} />}
      </CohortCardSection>
      <CohortCardSection title="수강 확정 현황">
        {enrollment !== null && (
          <RatioProgress count={enrollment.confirmed} total={enrollment.total} label="수강 확정" />
        )}
      </CohortCardSection>
    </CohortCard>
  );
};
