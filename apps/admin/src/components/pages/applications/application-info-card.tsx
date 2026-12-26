import { CohortBadge, Notice } from '@repo/ui';

import { ACCEPTANCE_CANCEL_TYPE_LABELS } from '@/lib/constants';
import type { AdminApplicationDetail } from '@/lib/schema/applications';
import { formatDotDate, formatKstDateTime, toKstDate } from '@/lib/utils/date';

import { ApplicationStatusBadge } from './application-status-badge';

type ApplicationInfoCardProps = {
  application: AdminApplicationDetail;
  /** 방금 보낸 메일의 결과 경고가 떠 있으면 true */
  hideEmailFailed: boolean;
};

export const ApplicationInfoCard = ({ application, hideEmailFailed }: ApplicationInfoCardProps) => {
  const { reviewedAt, reviewedBy, decidedAt, decidedBy, invite, confirmedAt, cancel } = application;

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
          <CohortBadge badge={application.cohortBadge} />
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
        {invite && (
          <>
            <dt className="font-bold text-text-secondary">초대 링크</dt>
            {invite.state === 'EXPIRED' ? (
              <dd className="text-status-error-fg">초대 링크가 만료되었습니다.</dd>
            ) : (
              <dd>{formatDotDate(toKstDate(invite.expiresAt))}까지</dd>
            )}
          </>
        )}
        {confirmedAt && (
          <>
            <dt className="font-bold text-text-secondary">수강 확정</dt>
            <dd>{formatKstDateTime(confirmedAt)}</dd>
          </>
        )}
        {cancel && (
          <>
            <dt className="font-bold text-text-secondary">취소 구분</dt>
            <dd>{ACCEPTANCE_CANCEL_TYPE_LABELS[cancel.type]}</dd>
            {cancel.memo && (
              <>
                <dt className="font-bold text-text-secondary">취소 메모</dt>
                <dd className="wrap-anywhere whitespace-pre-wrap">{cancel.memo}</dd>
              </>
            )}
            <dt className="font-bold text-text-secondary">취소 처리</dt>
            <dd>{`${formatKstDateTime(cancel.canceledAt)} · ${cancel.canceledBy.name}`}</dd>
          </>
        )}
      </dl>
      {invite?.emailFailed && !hideEmailFailed && (
        <Notice
          tone="warning"
          title="마지막 초대 메일이 전송되지 않았습니다. 초대 메일을 재발송해 주세요."
          className="mt-16"
        />
      )}
    </section>
  );
};
