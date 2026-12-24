'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  Badge,
  Button,
  DateTimeField,
  FieldError,
  ModalTemplate,
  TextareaField,
  TextField,
} from '@repo/ui';
import { useForm } from 'react-hook-form';

import { useCreateAssignment, useUpdateAssignment } from '@/hooks/cohort-detail';
import {
  assignmentFormSchema,
  type Assignment,
  type AssignmentRequest,
} from '@/lib/schema/cohort-detail';

const FORM_ID = 'assignment-form';

type AssignmentModalProps = {
  cohortId: string;
  cohortName: string;
  /** null이면 등록 */
  assignment: Assignment | null;
  round: number;
  onSaved?: (assignment: Assignment) => void;
  onClose: () => void;
};

/** 과제 등록·수정. useModal의 내용으로 쓴다 */
export const AssignmentModal = ({
  cohortId,
  cohortName,
  assignment,
  round,
  onSaved,
  onClose,
}: AssignmentModalProps) => {
  const createMutation = useCreateAssignment(cohortId);
  const updateMutation = useUpdateAssignment(cohortId, assignment?.id ?? '');
  const { mutate, isPending, error } = assignment ? updateMutation : createMutation;
  const { control, handleSubmit } = useForm<AssignmentRequest>({
    resolver: zodResolver(assignmentFormSchema),
    mode: 'onBlur',
    defaultValues: {
      title: assignment?.title ?? '',
      description: assignment?.description ?? '',
      dueAt: assignment?.dueAt ?? '',
    },
  });

  const save = (values: AssignmentRequest) =>
    mutate(values, {
      onSuccess: (saved) => {
        onSaved?.(saved);
        onClose();
      },
    });

  return (
    <ModalTemplate
      className="w-600"
      title={
        <>
          {assignment ? '과제 수정' : '과제 등록'}
          <Badge tone="brand">{cohortName}</Badge>
        </>
      }
      actions={
        <>
          <Button type="submit" form={FORM_ID} disabled={isPending}>
            {assignment ? '저장' : '등록'}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            취소
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit(save)} noValidate className="flex flex-col gap-20">
        <div className="flex flex-col gap-8 text-15 leading-[22px] font-bold text-text-primary">
          <p>
            차수 <span className="text-13 font-normal text-text-secondary">(자동)</span>
          </p>
          <p className="rounded-[10px] bg-bg-page px-16 py-14 text-text-body">{round}차</p>
        </div>
        <TextField
          control={control}
          name="title"
          label="과제 이름"
          required
          maxLength={50}
          placeholder="50자 이내"
        />
        <TextareaField
          control={control}
          name="description"
          label="설명"
          maxLength={1000}
          placeholder="1,000자 이내"
        />
        <DateTimeField control={control} name="dueAt" label="마감 일시" required />
        <FieldError message={error?.message} />
      </form>
    </ModalTemplate>
  );
};
