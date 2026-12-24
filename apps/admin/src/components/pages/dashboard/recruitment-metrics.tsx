import { MetricRow } from '@/components/ui';
import type { CohortMonitor } from '@/lib/schema/cohort-detail';

type RecruitmentMetricsProps = { recruitment: NonNullable<CohortMonitor['recruitment']> };

/** 막대는 모두 정원 대비 비율이다 */
export const RecruitmentMetrics = ({ recruitment }: RecruitmentMetricsProps) => {
  const { received, reviewed, accepted, rejected, capacity, receivedRate } = recruitment;

  return (
    <ul className="flex flex-col gap-10">
      <MetricRow label="접수" value={`${received}/${capacity}`} bar={receivedRate} />
      <MetricRow label="검토" value={`${reviewed}`} bar={(reviewed / capacity) * 100} />
      <MetricRow label="합격" value={`${accepted}`} bar={(accepted / capacity) * 100} />
      <MetricRow
        label="불합격"
        value={`${rejected}`}
        bar={(rejected / capacity) * 100}
        barClassName="bg-border-default"
      />
      <MetricRow label="접수율" value={`${receivedRate}%`} bar={receivedRate} />
    </ul>
  );
};
