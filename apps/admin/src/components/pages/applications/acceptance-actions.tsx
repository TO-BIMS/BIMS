'use client';

import { Button, useModal, type FormDrafts } from '@repo/ui';
import { useState } from 'react';

import { ApiError } from '@/api/core';
import type { useCancelAcceptance, useResendInvite } from '@/hooks/applications';
import type { AdminApplicationDetail } from '@/lib/schema/applications';

import { CancelAcceptanceModal } from './cancel-acceptance-modal';
import { DecisionModal } from './decision-modal';

type AcceptanceActionsProps = {
  application: AdminApplicationDetail;
  /** 결과 안내를 상세 화면이 보여 주므로 훅은 상세에서 부른다 */
  resend: ReturnType<typeof useResendInvite>;
  cancel: ReturnType<typeof useCancelAcceptance>;
  /** 모달을 열기 전에 지난 결과를 지운다 */
  onOpen: () => void;
  onNotPending: (message: string) => void;
};

/** 확정 대기 신청의 버튼 두 개: 초대 메일 재발송, 합격 취소 (05번) */
export const AcceptanceActions = ({
  application,
  resend,
  cancel,
  onOpen,
  onNotPending,
}: AcceptanceActionsProps) => {
  const drafts = useState<FormDrafts>({});
  // 취소에 성공해도 상세를 다시 받기 전에는 예전 상태라서 isSuccess까지 막는다
  const isBusy = resend.isPending || cancel.isPending || cancel.isSuccess;

  // 그사이 학생이 수강을 확정했을 수 있다. 그 밖의 오류는 모달 안에 보여 준다
  const closeIfNotPending = (error: Error, close: () => void) => {
    if (!(error instanceof ApiError) || error.code !== 'NOT_PENDING') return;
    close();
    onNotPending(error.message);
  };

  const resendModal = useModal((close) => (
    <DecisionModal
      type="resend"
      email={application.email}
      isPending={resend.isPending}
      isDisabled={isBusy}
      errorMessage={resend.error?.message}
      onConfirm={() =>
        resend.mutate(undefined, {
          onSuccess: close,
          onError: (error) => closeIfNotPending(error, close),
        })
      }
      onClose={close}
    />
  ));
  const cancelModal = useModal((close) => (
    <CancelAcceptanceModal
      applicationId={application.id}
      email={application.email}
      isPending={cancel.isPending}
      isDisabled={isBusy}
      errorMessage={cancel.error?.message}
      drafts={drafts}
      onConfirm={(values) =>
        cancel.mutate(values, {
          onSuccess: close,
          onError: (error) => closeIfNotPending(error, close),
        })
      }
      onClose={close}
    />
  ));

  const openModal = (open: () => void) => {
    onOpen();
    open();
  };

  return (
    <div className="flex gap-8">
      <Button variant="secondary" onClick={() => openModal(resendModal.open)} disabled={isBusy}>
        초대 메일 재발송
      </Button>
      <Button variant="dangerOutline" onClick={() => openModal(cancelModal.open)} disabled={isBusy}>
        합격 취소
      </Button>
      {resendModal.modal}
      {cancelModal.modal}
    </div>
  );
};
