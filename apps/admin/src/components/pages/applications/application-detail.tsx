'use client';

import { Button, Notice, useModal } from '@repo/ui';

import { ErrorState } from '@/components/ui';
import {
  useAcceptApplication,
  useApplication,
  useRejectApplication,
  useReviewApplication,
} from '@/hooks/applications';

import { ApplicationInfoCard } from './application-info-card';
import { DecisionModal } from './decision-modal';
import { EmailResultNotice } from './email-result-notice';
import { EssayCard } from './essay-card';
import { PortfolioCard } from './portfolio-card';

export const ApplicationDetail = ({ id }: { id: string }) => {
  const { data: application, isPending, isLoadingError, error, refetch } = useApplication(id);
  const review = useReviewApplication(id);
  const accept = useAcceptApplication(id);
  const reject = useRejectApplication(id);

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

  const openModal = (open: () => void) => {
    // 전에 실패한 이유가 남아 있지 않게 한다
    review.reset();
    accept.reset();
    reject.reset();
    open();
  };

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
      </div>
      {review.error && <Notice tone="error" title={review.error.message} />}
      {accept.data && (
        <EmailResultNotice
          type="accept"
          email={accept.data.email}
          studentId={accept.data.studentId}
        />
      )}
      {reject.data && <EmailResultNotice type="reject" email={reject.data.email} />}
      <div className="grid grid-cols-2 items-start gap-20 *:min-w-0">
        <ApplicationInfoCard application={application} />
        <PortfolioCard application={application} />
      </div>
      <EssayCard essay={application.essay} />
      {acceptModal.modal}
      {rejectModal.modal}
    </div>
  );
};
