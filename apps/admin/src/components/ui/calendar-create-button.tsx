'use client';

import { Button, useModal } from '@repo/ui';

import { ScheduleModal } from './schedule-modal';

type CalendarCreateButtonProps = {
  /** null이면 전체 일정으로 등록 */
  cohortId: string | null;
  today: string;
  /** 과정만 고르고 기수를 고르지 않은 동안은 비활성 (04번) */
  disabled?: boolean;
  /** 기수 상세 탭 줄에서는 md(40px) */
  size?: 'md';
};

export const CalendarCreateButton = ({
  cohortId,
  today,
  disabled,
  size,
}: CalendarCreateButtonProps) => {
  const createModal = useModal((close) => (
    <ScheduleModal schedule={null} cohortId={cohortId} today={today} onClose={close} />
  ));

  return (
    <>
      <Button size={size} disabled={disabled} onClick={createModal.open}>
        일정 등록
      </Button>
      {createModal.modal}
    </>
  );
};
