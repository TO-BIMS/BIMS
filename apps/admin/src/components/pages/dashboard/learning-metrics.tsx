import type { CohortMonitor } from '@/lib/schema/cohort-detail';

import { MetricRow } from './metric-row';

type LearningMetricsProps = { learning: NonNullable<CohortMonitor['learning']> };

/** 값이 null인 지표(과제·팀 프로젝트를 쓰지 않는 기수 등)는 줄째 그리지 않는다 (15번) */
export const LearningMetrics = ({ learning }: LearningMetricsProps) => {
  const rates = [
    { label: '진도율', rate: learning.progressRate },
    { label: '누적 출석률', rate: learning.attendanceRate },
    { label: '프로젝트 진척', rate: learning.projectProgress },
    { label: '과제 제출률', rate: learning.assignmentSubmitRate },
  ];

  return (
    <ul className="flex flex-col gap-10">
      {rates.map(
        ({ label, rate }) =>
          rate !== null && <MetricRow key={label} label={label} value={`${rate}%`} bar={rate} />,
      )}
      {learning.missingAssignments !== null && (
        <MetricRow label="미제출 과제" value={`${learning.missingAssignments}건`} />
      )}
    </ul>
  );
};
