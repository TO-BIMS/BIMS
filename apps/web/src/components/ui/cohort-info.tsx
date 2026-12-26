import type { CohortSummary } from '@/lib/schema/courses';
import { formatClassTime } from '@/lib/utils/courses';
import { formatDate } from '@/lib/utils/date';

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex flex-col gap-2 md:flex-row md:flex-wrap md:gap-x-28">
    <dt className="text-14 leading-[20px] text-text-secondary md:w-56">{label}</dt>
    <dd className="text-14 leading-[20px] text-text-primary">{value}</dd>
  </div>
);

/** 기수 카드의 모집 기간·교육 기간·수업 시간·정원 (WEB-01 과정 카드, WEB-03 신청 폼) */
export const CohortInfo = ({ cohort }: { cohort: CohortSummary }) => (
  <dl className="flex flex-col gap-10">
    <InfoRow
      label="모집 기간"
      value={`${formatDate(cohort.recruitStartAt)} ~ ${formatDate(cohort.recruitEndAt)}`}
    />
    <InfoRow
      label="교육 기간"
      value={`${formatDate(cohort.startDate)} ~ ${formatDate(cohort.endDate)}`}
    />
    <InfoRow label="수업 시간" value={formatClassTime(cohort.classTime)} />
    <InfoRow label="정원" value={`${cohort.capacity}명`} />
  </dl>
);
