'use client';

import { Button, ModalTemplate, useModal } from '@repo/ui';

import { ModalCancelButton } from '@/components/ui';
import { useDeleteTeam } from '@/hooks/cohort-detail';
import type { Team } from '@/lib/schema/cohort-detail';

type TeamDeleteButtonProps = {
  cohortId: string;
  teamProjectId: string;
  team: Team;
  onError: (message: string) => void;
};

export const TeamDeleteButton = ({
  cohortId,
  teamProjectId,
  team,
  onError,
}: TeamDeleteButtonProps) => {
  const { mutate, isPending } = useDeleteTeam(cohortId, teamProjectId, team.id);

  const { open, modal } = useModal((close) => (
    <ModalTemplate
      isPending={isPending}
      title={`${team.number}팀 삭제`}
      description="이 팀을 삭제할까요? 삭제하면 되돌릴 수 없습니다."
      actions={
        <>
          <Button
            variant="danger"
            onClick={() =>
              mutate(undefined, { onError: (error) => onError(error.message), onSettled: close })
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
      <Button variant="dangerOutline" size="sm" aria-label={`${team.number}팀 삭제`} onClick={open}>
        삭제
      </Button>
      {modal}
    </>
  );
};
