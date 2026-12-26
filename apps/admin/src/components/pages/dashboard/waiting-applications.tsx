import type { CohortMonitor } from '@/lib/schema/cohort-detail';

type WaitingApplicationsProps = { recruitment: NonNullable<CohortMonitor['recruitment']> };

export const WaitingApplications = ({ recruitment }: WaitingApplicationsProps) => {
  if (recruitment.waitingCount === 0) {
    return <p className="text-14 text-text-secondary">검토를 기다리는 신청이 없습니다.</p>;
  }

  return (
    <>
      <ul className="flex flex-col gap-10 text-14">
        {recruitment.waiting.map((application) => (
          <li key={application.applicationId} className="flex justify-between gap-8">
            <span className="font-bold text-text-primary">{application.name}</span>
            <span className="text-status-caution-fg">{application.waitingDays}일 지남</span>
          </li>
        ))}
      </ul>
      <p className="mt-12 border-t border-border-divider pt-12 text-14 text-text-secondary">
        전체 대기 <span className="font-bold text-text-primary">{recruitment.waitingCount}명</span>
      </p>
    </>
  );
};
