'use client';

import { Button, buttonVariants, Notice, useModal } from '@repo/ui';
import Link from 'next/link';

import {
  DecisionModal,
  EmailResultNotice,
  ErrorState,
  ErrorToast,
  HistoryCard,
} from '@/components/ui';
import { useAdminMe } from '@/hooks/admin-users';
import {
  useAcceptApplication,
  useApplication,
  useCancelAcceptance,
  useRejectApplication,
  useResendInvite,
  useReviewApplication,
} from '@/hooks/applications';
import { useErrorToast } from '@/hooks/ui';
import { createApplicationHistory } from '@/lib/utils/applications';

import { AcceptanceActions } from './acceptance-actions';
import { ApplicationInfoCard } from './application-info-card';
import { EssayCard } from './essay-card';
import { PortfolioCard } from './portfolio-card';

export const ApplicationDetail = ({ id }: { id: string }) => {
  const { data: application, isPending, isLoadingError, error, refetch } = useApplication(id);
  const review = useReviewApplication(id);
  const accept = useAcceptApplication(id);
  const reject = useRejectApplication(id);
  const resend = useResendInvite(id);
  const cancel = useCancelAcceptance(id);
  const { data: me } = useAdminMe();
  const { message, showError } = useErrorToast();

  const isOpen = application?.status === 'SUBMITTED' || application?.status === 'REVIEWING';
  // 처리에 성공해도 상세를 다시 받기 전에는 예전 상태라서 isSuccess까지 막는다
  const isBusy =
    review.isPending ||
    accept.isPending ||
    accept.isSuccess ||
    reject.isPending ||
    reject.isSuccess;

  const acceptModal = useModal((close) => (
    <DecisionModal
      type="accept"
      email={application?.email ?? ''}
      isPending={accept.isPending}
      isDisabled={isBusy || !isOpen}
      errorMessage={accept.error?.message}
      onConfirm={() => accept.mutate(undefined, { onSuccess: close })}
      onClose={close}
    />
  ));
  const rejectModal = useModal((close) => (
    <DecisionModal
      type="reject"
      email={application?.email ?? ''}
      isPending={reject.isPending}
      isDisabled={isBusy || !isOpen}
      errorMessage={reject.error?.message}
      onConfirm={() => reject.mutate(undefined, { onSuccess: close })}
      onClose={close}
    />
  ));

  if (isPending) return <p className="text-15 text-text-secondary">신청을 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  // 전에 실패한 이유나 메일 경고가 남아 있지 않게 한다
  const resetResults = () => {
    review.reset();
    accept.reset();
    reject.reset();
    resend.reset();
    cancel.reset();
  };
  const openModal = (open: () => void) => {
    resetResults();
    open();
  };
  // 방금 보낸 결과 경고와 "마지막 초대 메일" 안내가 겹치지 않게 한다
  const lastInviteEmail = resend.data?.email ?? accept.data?.email ?? 'SENT';

  return (
    <div className="flex flex-col gap-20">
      <div className="flex items-center justify-between">
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
          신청 상세
        </h1>
        {isOpen && (
          <div className="flex gap-8">
            {application.status === 'SUBMITTED' && (
              <Button variant="outline" onClick={() => review.mutate()} disabled={isBusy}>
                검토 시작
              </Button>
            )}
            <Button
              variant="secondary"
              onClick={() => openModal(rejectModal.open)}
              disabled={isBusy}
            >
              불합격
            </Button>
            <Button onClick={() => openModal(acceptModal.open)} disabled={isBusy}>
              승인 (합격)
            </Button>
          </div>
        )}
        {application.status === 'ACCEPTED' && (
          <AcceptanceActions
            application={application}
            resend={resend}
            cancel={cancel}
            onOpen={resetResults}
            onNotPending={showError}
          />
        )}
        {application.studentId && me?.permissions.includes('STUDENTS_VIEW') && (
          <Link
            href={`/students/${application.studentId}`}
            className={buttonVariants({ variant: 'secondary' })}
          >
            수강생 상세로 이동
          </Link>
        )}
      </div>
      {review.error && <Notice tone="error" title={review.error.message} />}
      {accept.data && <EmailResultNotice type="accept" email={accept.data.email} />}
      {reject.data && <EmailResultNotice type="reject" email={reject.data.email} />}
      {resend.data && <EmailResultNotice type="resend" email={resend.data.email} />}
      {cancel.data && <EmailResultNotice type="cancel" email={cancel.data.email} />}
      <div className="grid grid-cols-2 items-start gap-20 *:min-w-0">
        <ApplicationInfoCard
          application={application}
          hideEmailFailed={lastInviteEmail !== 'SENT'}
        />
        <PortfolioCard application={application} />
      </div>
      <EssayCard essay={application.essay} />
      <HistoryCard title="처리 이력" entries={createApplicationHistory(application)} />
      {acceptModal.modal}
      {rejectModal.modal}
      <ErrorToast message={message} />
    </div>
  );
};
