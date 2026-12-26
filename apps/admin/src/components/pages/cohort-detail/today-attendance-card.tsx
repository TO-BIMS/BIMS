import { DashboardCard, ProgressBar } from '@/components/ui';
import type { TodayCohort } from '@/lib/schema/dashboard';
import { getTodayStateLabel } from '@/lib/utils/dashboard';
import { formatKstTime } from '@/lib/utils/date';

export const TodayAttendanceCard = ({ today }: { today: TodayCohort }) => (
  <DashboardCard title="당일 출결">
    <p className="text-14 leading-[20px] font-bold text-text-primary">
      {getTodayStateLabel(today)}
      {today.startAt !== null && today.endAt !== null && (
        <span className="ml-8 text-13 font-normal text-text-secondary">
          {formatKstTime(today.startAt)} ~ {formatKstTime(today.endAt)}
        </span>
      )}
    </p>
    <dl className="mt-14 flex flex-col gap-14 text-14 leading-[20px]">
      <div className="flex justify-between">
        <dt className="text-text-secondary">출석</dt>
        <dd className="font-bold text-text-primary">
          {today.present}/{today.total}
        </dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-text-secondary">지각</dt>
        <dd className="font-bold text-status-caution-fg">{today.late}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-text-secondary">미확인</dt>
        <dd className="font-bold text-status-error-fg">{today.unconfirmed}</dd>
      </div>
    </dl>
    {today.rate !== null && (
      <div className="mt-14 flex items-center gap-12">
        <ProgressBar value={today.rate} />
        <span className="shrink-0 text-14 font-bold text-text-primary">출석률 {today.rate}%</span>
      </div>
    )}
  </DashboardCard>
);
