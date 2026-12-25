'use client';

import { Button, ModalTemplate, RadioGroupField } from '@repo/ui';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';

import type { ScheduleScopeQuery } from '@/lib/schema/schedules';

const SCOPE_OPTIONS = [
  { value: 'one', label: '이 일정만' },
  { value: 'following', label: '이후 모두' },
];

type Scope = ScheduleScopeQuery['scope'];

type ScheduleScopeModalProps = {
  action: '수정' | '삭제';
  isPending: boolean;
  /** 저장·삭제에 실패했을 때의 안내 상자 */
  errorNotice: ReactNode;
  onConfirm: (scope: Scope) => void;
  /** 일정 모달로 돌아간다 */
  onCancel: () => void;
};

/** 반복 일정을 저장·삭제할 때 범위를 고른다 */
export const ScheduleScopeModal = ({
  action,
  isPending,
  errorNotice,
  onConfirm,
  onCancel,
}: ScheduleScopeModalProps) => {
  const { control, handleSubmit } = useForm<{ scope: NonNullable<Scope> }>({
    defaultValues: { scope: 'one' },
  });

  return (
    <ModalTemplate
      isPending={isPending}
      title={`반복 일정 ${action}`}
      actions={
        <>
          <Button
            variant={action === '삭제' ? 'danger' : 'primary'}
            onClick={handleSubmit(({ scope }) => onConfirm(scope))}
            disabled={isPending}
          >
            {action}
          </Button>
          <Button variant="outline" onClick={onCancel} disabled={isPending}>
            취소
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-16">
        {errorNotice}
        <RadioGroupField
          control={control}
          name="scope"
          label={`이 일정은 반복 일정이에요. 어떤 일정을 ${action}할까요?`}
          options={SCOPE_OPTIONS}
        />
      </div>
    </ModalTemplate>
  );
};
