import { cn } from '@repo/ui';

import { CohortCardHeader } from './cohort-card-header';
import { MetricRow } from './metric-row';
import { ProgressBar } from './progress-bar';

const TOP_BORDER_COLORS: Record<string, string> = {
  FE: 'border-t-track-fe',
  BE: 'border-t-track-be',
  AI: 'border-t-track-ai',
};

type Risk = { name: string; reason: string; isCaution?: boolean };
type Metric = { label: string; value: string; bar: number; isMuted?: boolean };

export type InProgressCohortCardProps = {
  courseCode: string;
  name: string;
  status: string;
  dday: string;
  isDdayUrgent: boolean;
  period: string;
  risks: Risk[];
  metrics: Metric[];
  completed: number;
  total: number;
  /** 수료 현황 막대 길이(0~100) */
  completionBar: number;
};

export const InProgressCohortCard = ({
  courseCode,
  name,
  status,
  dday,
  isDdayUrgent,
  period,
  risks,
  metrics,
  completed,
  total,
  completionBar,
}: InProgressCohortCardProps) => (
  <article
    className={cn(
      'rounded-lg border border-t-4 border-border-divider bg-bg-surface p-24',
      TOP_BORDER_COLORS[courseCode],
    )}
  >
    <CohortCardHeader
      courseCode={courseCode}
      name={name}
      status={status}
      statusClassName="bg-status-sucess-bg text-status-sucess-fg"
      dday={dday}
      isDdayUrgent={isDdayUrgent}
      period={period}
    />

    <div className="flex flex-col divide-y divide-border-divider border-t border-border-divider md:grid md:grid-cols-3 md:divide-x md:divide-y-0 md:border-t-0">
      <section className="py-16 md:py-0 md:pr-24">
        <h4 className="mb-12 text-14 font-bold text-text-primary">위험 신호</h4>
        {risks.length === 0 ? (
          <p className="text-14 text-text-secondary">위험 신호 수강생이 없어요.</p>
        ) : (
          <ul className="flex flex-col gap-10 text-14">
            {risks.map((risk) => (
              <li key={risk.name} className="flex justify-between gap-8">
                <span className="font-bold text-text-primary">{risk.name}</span>
                <span
                  className={risk.isCaution ? 'text-status-caution-fg' : 'text-status-error-fg'}
                >
                  {risk.reason}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="py-16 md:px-24 md:py-0">
        <h4 className="mb-12 text-14 font-bold text-text-primary">학습 진행</h4>
        <ul className="flex flex-col gap-10">
          {metrics.map((metric) => (
            <MetricRow
              key={metric.label}
              label={metric.label}
              value={metric.value}
              bar={metric.bar}
              barClassName={metric.isMuted ? 'bg-base-300' : undefined}
            />
          ))}
        </ul>
      </section>

      <section className="py-16 md:py-0 md:pl-24">
        <h4 className="mb-12 text-14 font-bold text-text-primary">수료 현황</h4>
        <p className="mb-8 text-14 text-text-secondary">
          <span className="mr-4 font-heading text-24 font-bold text-text-primary">{completed}</span>
          / {total}명 수료 기준 충족
        </p>
        <ProgressBar value={completionBar} className="bg-green-500" />
      </section>
    </div>

    <p className="mt-16 text-12 text-text-secondary">
      위험 기준: 연속 결석 3일 · 누적 지각 4회 · 출석률 80% 미만 (운영 설정값)
    </p>
  </article>
);
