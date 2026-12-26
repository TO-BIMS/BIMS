import { ProgressBar } from './progress-bar';

type RatioProgressProps = { count: number; total: number; label: string; barClassName?: string };

/** 수료 현황·수강 확정 현황: 큰 숫자와 막대. 예: "26 / 28명 수료 기준 충족" */
export const RatioProgress = ({
  count,
  total,
  label,
  barClassName = 'bg-status-success-fg',
}: RatioProgressProps) => (
  <>
    <p className="mb-8 text-14 text-text-secondary">
      <span className="mr-4 font-heading text-24 font-bold text-text-primary">{count}</span>
      {`/ ${total}명 ${label}`}
    </p>
    <ProgressBar value={total === 0 ? 0 : (count / total) * 100} className={barClassName} />
  </>
);
