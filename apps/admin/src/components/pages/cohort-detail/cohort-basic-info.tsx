import { DashboardCard } from '@/components/ui';
import type { AdminCohortDetail } from '@/lib/schema/cohorts';
import { formatClassTime } from '@/lib/utils/cohorts';
import { formatDotDate, toKstDate } from '@/lib/utils/date';

const joinNames = (people: { name: string }[]) => people.map(({ name }) => name).join(', ') || '-';

export const CohortBasicInfo = ({ cohort }: { cohort: AdminCohortDetail }) => {
  const recruitStart = formatDotDate(toKstDate(cohort.recruitStartAt));
  const recruitEnd = formatDotDate(toKstDate(cohort.recruitEndAt));
  const items = [
    { label: '모집 기간', value: `${recruitStart} ~ ${recruitEnd}` },
    {
      label: '교육 기간',
      value: `${formatDotDate(cohort.startDate)} ~ ${formatDotDate(cohort.endDate)}`,
    },
    { label: '수업 시간', value: formatClassTime(cohort.classTime) },
    { label: '강사진', value: joinNames(cohort.instructors) },
    { label: '담당 클래스 매니저', value: joinNames(cohort.classManagers) },
    { label: '담당 관리자', value: joinNames(cohort.admins) },
  ];

  return (
    <DashboardCard title="기본 정보">
      <dl className="grid grid-cols-3 gap-x-24 gap-y-14 text-14 leading-[20px]">
        {items.map(({ label, value }) => (
          <div key={label} className="flex gap-12">
            <dt className="w-120 shrink-0 text-text-secondary">{label}</dt>
            <dd className="min-w-0 font-bold break-words text-text-primary">{value}</dd>
          </div>
        ))}
      </dl>
    </DashboardCard>
  );
};
