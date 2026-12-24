import { ProgressBar } from './progress-bar';

type MetricRowProps = {
  label: string;
  value: string;
  /** 막대 길이(퍼센트). 없으면 숫자만 보인다 */
  bar?: number;
  barClassName?: string;
};

export const MetricRow = ({ label, value, bar, barClassName }: MetricRowProps) => (
  <li className="flex items-center gap-12 text-14">
    <span className="w-88 shrink-0 text-text-body">{label}</span>
    {bar !== undefined && <ProgressBar value={bar} className={barClassName} />}
    <span className="ml-auto w-48 shrink-0 text-right font-bold text-text-primary">{value}</span>
  </li>
);
