import { ProgressBar } from './progress-bar';

type MetricRowProps = {
  label: string;
  value: string;
  /** 0~100. 막대 길이 */
  bar: number;
  barClassName?: string;
};

export const MetricRow = ({ label, value, bar, barClassName }: MetricRowProps) => (
  <li className="grid grid-cols-[88px_1fr_48px] items-center gap-12 text-14">
    <span className="text-text-body">{label}</span>
    <ProgressBar value={bar} className={barClassName} />
    <span className="text-right font-bold text-text-primary">{value}</span>
  </li>
);
