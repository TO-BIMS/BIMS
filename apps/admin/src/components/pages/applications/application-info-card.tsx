import { CohortBadge } from '@repo/ui';

import type { AdminApplicationDetail } from '@/lib/schema/applications';
import { formatKstDateTime } from '@/lib/utils/date';

import { ApplicationStatusBadge } from './application-status-badge';

export const ApplicationInfoCard = ({ application }: { application: AdminApplicationDetail }) => {
  const { reviewedAt, reviewedBy, decidedAt, decidedBy } = application;

  return (
    <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
      <h2 className="text-17 leading-[26px] font-bold text-text-primary">신청 정보</h2>
      <dl className="mt-16 grid grid-cols-[140px_1fr] gap-x-16 gap-y-12 text-15 leading-[24px] text-text-primary">
        <dt className="font-bold text-text-secondary">이름</dt>
        <dd className="font-bold break-all">{application.name}</dd>
        <dt className="font-bold text-text-secondary">이메일</dt>
        <dd className="break-all">{application.email}</dd>
        <dt className="font-bold text-text-secondary">지원 기수</dt>
        <dd>
          <CohortBadge badge={application.cohortName} />
        </dd>
        <dt className="font-bold text-text-secondary">신청일</dt>
        <dd>{formatKstDateTime(application.createdAt)}</dd>
        <dt className="self-center font-bold text-text-secondary">상태</dt>
        <dd>
          <ApplicationStatusBadge status={application.status} size="md" />
        </dd>
        {reviewedAt && (
          <>
            <dt className="font-bold text-text-secondary">검토 시작</dt>
            <dd>{`${formatKstDateTime(reviewedAt)} · ${reviewedBy?.name}`}</dd>
          </>
        )}
        {decidedAt && (
          <>
            <dt className="font-bold text-text-secondary">처리</dt>
            <dd>{`${formatKstDateTime(decidedAt)} · ${decidedBy?.name}`}</dd>
          </>
        )}
      </dl>
    </section>
  );
};
