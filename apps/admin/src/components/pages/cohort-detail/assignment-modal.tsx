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
  useDraftForm,
  type FormDraftState,
} from '@repo/ui';
import { useId } from 'react';

import { useCreateAssignment, useUpdateAssignment } from '@/hooks/cohort-detail';
import {
  assignmentFormSchema,
  type Assignment,
  type AssignmentRequest,
} from '@/lib/schema/cohort-detail';

import { AutoNumber } from './auto-number';

type AssignmentModalProps = {
  cohortId: string;
  cohortBadge: string;
  /** null이면 등록 */
  assignment: Assignment | null;
  round: number;
  onSaved?: (assignment: Assignment) => void;
  /** 닫아도 남길 내용. 부모의 useState<FormDrafts>를 넘긴다 */
  drafts: FormDraftState;
  onClose: () => void;
};

/** 과제 등록·수정. useModal의 내용으로 쓴다 */
export const AssignmentModal = ({
  cohortId,
  cohortBadge,
  assignment,
  round,
  onSaved,
  drafts,
  onClose,
}: AssignmentModalProps) => {
  const formId = useId();
  const createMutation = useCreateAssignment(cohortId);
  const updateMutation = useUpdateAssignment(cohortId, assignment?.id ?? '');
  const { mutate, isPending, error } = assignment ? updateMutation : createMutation;
  const { control, handleSubmit, draftNotice, discardDraft } = useDraftForm<AssignmentRequest>({
    drafts,
    draftKey: assignment?.id ?? cohortId,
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
        discardDraft();
        onSaved?.(saved);
        onClose();
      },
    });

  return (
    <ModalTemplate
      isPending={isPending}
      className="w-600"
      title={
        <>
          {assignment ? '과제 수정' : '과제 등록'}
          <Badge tone="brand">{cohortBadge}</Badge>
        </>
      }
      actions={
        <>
          <Button type="submit" form={formId} disabled={isPending}>
            {assignment ? '저장' : '등록'}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            취소
          </Button>
        </>
      }
    >
      {draftNotice}
      <form id={formId} onSubmit={handleSubmit(save)} noValidate className="flex flex-col gap-20">
        <AutoNumber label="차수" value={`${round}차`} />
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
