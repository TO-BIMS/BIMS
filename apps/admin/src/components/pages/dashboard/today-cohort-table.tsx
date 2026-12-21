import { CohortChip } from '@/components/ui';
import type { TodayCohort } from '@/lib/schema/dashboard';
import { getTodayStateLabel } from '@/lib/utils/dashboard';
import { formatKstTime } from '@/lib/utils/date';

import { ProgressBar } from './progress-bar';

export const TodayCohortTable = ({ cohorts }: { cohorts: TodayCohort[] }) => (
  <table className="w-full text-14">
    <thead>
      <tr className="border-b border-border-divider text-left text-12 text-text-secondary">
        <th className="py-8 font-normal">기수</th>
        <th className="py-8 font-normal">상태</th>
        <th className="py-8 font-normal">출석</th>
        <th className="py-8 font-normal">지각</th>
        <th className="py-8 font-normal">미확인</th>
        <th className="py-8 font-normal">출석률</th>
      </tr>
    </thead>
    <tbody>
      {cohorts.map((cohort) => (
        <tr key={cohort.cohortId} className="border-b border-border-divider">
          <td className="py-10">
            <CohortChip courseCode={cohort.courseCode} label={cohort.cohortName} />
          </td>
          <td className="py-10">
            <span className="font-bold text-text-primary">{getTodayStateLabel(cohort)}</span>
            {cohort.startAt !== null && cohort.endAt !== null && (
              <span className="ml-6 text-12 text-text-secondary">
                {formatKstTime(cohort.startAt)} ~ {formatKstTime(cohort.endAt)}
              </span>
            )}
          </td>
          <td className="py-10 text-text-primary">
            {cohort.present}/{cohort.total}
          </td>
          <td className="py-10 text-status-caution-fg">{cohort.late}</td>
          <td className="py-10 text-status-error-fg">{cohort.unconfirmed}</td>
          <td className="py-10">
            {cohort.rate !== null && (
              <div className="flex items-center gap-8">
                <div className="w-80">
                  <ProgressBar value={cohort.rate} />
                </div>
                <span className="font-bold text-text-primary">{cohort.rate}%</span>
              </div>
            )}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);
