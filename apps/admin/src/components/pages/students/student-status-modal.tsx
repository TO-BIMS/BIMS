'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  FieldError,
  ModalTemplate,
  RadioGroupField,
  TextareaField,
  useDraftForm,
  type FormDraftState,
} from '@repo/ui';
import { useId } from 'react';

import { useChangeStudentStatus } from '@/hooks/students';
import { STUDENT_STATUS_LABELS } from '@/lib/constants';
import {
  changeStudentStatusRequestSchema,
  type AdminStudentDetail,
  type ChangeStudentStatusRequest,
} from '@/lib/schema/students';

type StudentStatusModalProps = {
  student: AdminStudentDetail;
  /** 닫아도 남길 내용. 부모의 useState<FormDrafts>를 넘긴다 */
  drafts: FormDraftState;
  onClose: () => void;
};

/** 상태 변경 모달 (ADM-10). 하차는 DROP 처리로 따로 한다. useModal의 내용으로 쓴다 */
export const StudentStatusModal = ({ student, drafts, onClose }: StudentStatusModalProps) => {
  const formId = useId();
  const { mutate, isPending, error } = useChangeStudentStatus(student.id);
  const { control, handleSubmit, draftNotice, discardDraft } =
    useDraftForm<ChangeStudentStatusRequest>({
      drafts,
      // 상태가 바뀌면 고를 수 있는 값도 달라지므로 예전 내용을 불러오지 않는다
      draftKey: `${student.id}:${student.status}`,
      resolver: zodResolver(changeStudentStatusRequestSchema, {
        error: (issue) => (issue.path?.[0] === 'to' ? '상태를 선택해 주세요.' : undefined),
      }),
      mode: 'onBlur',
      defaultValues: { reason: '' },
    });
  const options = (['ENROLLED', 'ON_LEAVE', 'COMPLETED'] as const)
    .filter((status) => status !== student.status)
    .map((value) => ({ value, label: STUDENT_STATUS_LABELS[value] }));

  const save = ({ to, reason }: ChangeStudentStatusRequest) =>
    mutate(
      { to, reason: reason || undefined },
      {
        onSuccess: () => {
          discardDraft();
          onClose();
        },
      },
    );

  return (
    <ModalTemplate
      isPending={isPending}
      title="상태 변경"
      actions={
        <>
          <Button type="submit" form={formId} disabled={isPending}>
            {isPending ? '처리 중…' : '변경'}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            취소
          </Button>
        </>
      }
    >
      {draftNotice}
      <form
        // 첫 라디오에 초점이 가면 다른 선택지를 누를 때 필수 오류가 떠서 창이 움직이고 클릭이 빗나간다
        ref={(form) => form?.setAttribute('autofocus', '')}
        tabIndex={-1}
        id={formId}
        onSubmit={handleSubmit(save)}
        noValidate
        className="flex flex-col gap-20 outline-none"
      >
        <RadioGroupField control={control} name="to" label="상태" required options={options} />
        <TextareaField
          control={control}
          name="reason"
          label="사유"
          maxLength={200}
          placeholder="사유를 입력하세요"
        />
        <FieldError message={error?.message} />
      </form>
    </ModalTemplate>
  );
};
