'use client';

import { Button, ModalTemplate, useModal } from '@repo/ui';

import { ModalCancelButton } from '@/components/ui';
import { useDeleteAssignment } from '@/hooks/cohort-detail';

type AssignmentDeleteButtonProps = {
  cohortId: string;
  assignmentId: string;
  onError: (message: string) => void;
};

export const AssignmentDeleteButton = ({
  cohortId,
  assignmentId,
  onError,
}: AssignmentDeleteButtonProps) => {
  const { mutate, isPending } = useDeleteAssignment(cohortId);

  const { open, modal } = useModal((close) => (
    <ModalTemplate
      isPending={isPending}
      title="과제 삭제"
      description="이 과제를 삭제할까요? 삭제하면 되돌릴 수 없습니다."
      actions={
        <>
          <Button
            variant="danger"
            onClick={() =>
              mutate(assignmentId, {
                onError: (error) => onError(error.message),
                onSettled: close,
              })
            }
            disabled={isPending}
          >
            삭제
          </Button>
          <ModalCancelButton onClick={close} disabled={isPending} />
        </>
      }
    />
  ));

  return (
    <>
      <Button variant="dangerOutline" size="sm" onClick={open}>
        삭제
      </Button>
      {modal}
    </>
  );
};
