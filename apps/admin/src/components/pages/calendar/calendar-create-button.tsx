'use client';

import { Button, useModal } from '@repo/ui';

import { ScheduleModal } from '@/components/ui';

type CalendarCreateButtonProps = {
  /** null이면 전체 일정으로 등록 */
  cohortName: string | null;
  /** 과정만 고르고 기수를 고르지 않은 동안은 비활성 (04번) */
  disabled: boolean;
};

export const CalendarCreateButton = ({ cohortName, disabled }: CalendarCreateButtonProps) => {
  const createModal = useModal((close) => (
    <ScheduleModal schedule={null} cohortName={cohortName} onClose={close} />
  ));

  return (
    <>
      <Button disabled={disabled} onClick={createModal.open}>
        일정 등록
      </Button>
      {createModal.modal}
    </>
  );
};
