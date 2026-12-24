import { DashboardCard } from '@/components/ui';
import type { CohortMonitor } from '@/lib/schema/cohort-detail';

type RecruitmentCardProps = { recruitment: NonNullable<CohortMonitor['recruitment']> };

export const RecruitmentCard = ({ recruitment }: RecruitmentCardProps) => {
  const items = [
    { label: '접수', value: recruitment.received, unit: `/${recruitment.capacity}` },
    { label: '검토', value: recruitment.reviewed },
    { label: '합격', value: recruitment.accepted },
    { label: '불합격', value: recruitment.rejected },
    { label: '접수율', value: `${recruitment.receivedRate}%` },
  ];

  return (
    <DashboardCard title="지원 내역">
      <dl className="grid grid-cols-5 gap-12">
        {items.map(({ label, value, unit }) => (
          <div key={label} className="rounded-md bg-bg-subtle p-16">
            <dt className="text-13 leading-[18px] text-text-secondary">{label}</dt>
            <dd className="mt-2 font-heading text-22 leading-[30px] font-bold text-text-primary">
              {value}
              {unit && <span className="text-14 font-normal text-text-secondary">{unit}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </DashboardCard>
  );
};
