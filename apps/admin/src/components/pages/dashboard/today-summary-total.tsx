import type { TodayBlock } from '@/lib/schema/dashboard';

type TodaySummaryTotalProps = {
  summary: NonNullable<TodayBlock['summary']>;
  cohortCount: number;
};

export const TodaySummaryTotal = ({ summary, cohortCount }: TodaySummaryTotalProps) => (
  <div className="mb-16 flex items-end justify-between gap-12 rounded-md bg-bg-subtle px-20 py-16">
    {/* 대상이 0명이면 출석률이 null이라 그리지 않는다 */}
    {summary.rate !== null && (
      <div>
        <p className="text-12 text-text-secondary">전체 출석률 · 진행 중 기수 {cohortCount}개</p>
        <p className="font-heading text-32 font-bold text-text-primary">{summary.rate}%</p>
      </div>
    )}
    <dl className="flex gap-24 text-center">
      <div>
        <dt className="text-12 text-text-secondary">출석</dt>
        <dd className="text-20 font-bold text-text-primary">
          {summary.present}
          <span className="text-14 font-normal text-text-secondary">/{summary.total}</span>
        </dd>
      </div>
      <div>
        <dt className="text-12 text-text-secondary">지각</dt>
        <dd className="text-20 font-bold text-status-caution-fg">{summary.late}</dd>
      </div>
      <div>
        <dt className="text-12 text-text-secondary">미확인</dt>
        <dd className="text-20 font-bold text-status-error-fg">{summary.unconfirmed}</dd>
      </div>
    </dl>
  </div>
);
