'use client';

import { Button, ModalTemplate, RadioGroupField } from '@repo/ui';
import { useForm } from 'react-hook-form';

const SCOPE_OPTIONS = [
  { value: 'one', label: '이 일정만' },
  { value: 'following', label: '이후 모두' },
];

type ScheduleScopeModalProps = {
  action: '수정' | '삭제';
  onClose: () => void;
};

/** 반복 일정을 저장·삭제할 때 범위를 고른다 */
export const ScheduleScopeModal = ({ action, onClose }: ScheduleScopeModalProps) => {
  const { control } = useForm({ defaultValues: { scope: 'one' } });

  return (
    <ModalTemplate
      title={`반복 일정 ${action}`}
      actions={
        <>
          <Button variant="outline" onClick={onClose}>
            취소
          </Button>
          <Button variant={action === '삭제' ? 'danger' : 'primary'} onClick={onClose}>
            {action}
          </Button>
        </>
      }
    >
      <RadioGroupField
        control={control}
        name="scope"
        label={`이 일정은 반복 일정이에요. 어떤 일정을 ${action}할까요?`}
        options={SCOPE_OPTIONS}
      />
    </ModalTemplate>
  );
};
