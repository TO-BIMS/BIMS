'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  FieldError,
  ModalTemplate,
  TextField,
  useDraftForm,
  type FormDraftState,
} from '@repo/ui';
import { useId, useState } from 'react';
import { useWatch } from 'react-hook-form';

import { useUpdateStudent } from '@/hooks/students';
import {
  studentInfoFormSchema,
  type AdminStudentDetail,
  type StudentInfoFormValues,
} from '@/lib/schema/students';
import { createStudentChanges, formatPhone } from '@/lib/utils/students';

type StudentEditModalProps = {
  student: AdminStudentDetail;
  /** 닫아도 남길 내용. 부모의 useState<FormDrafts>를 넘긴다 */
  drafts: FormDraftState;
  onClose: () => void;
};

/** 정보 수정 모달 (ADM-10). 성별은 카드에서 바로 바꾼다. useModal의 내용으로 쓴다 */
export const StudentEditModal = ({ student, drafts, onClose }: StudentEditModalProps) => {
  const formId = useId();
  // 창을 연 뒤 다른 관리자가 바꾼 값을 옛 값으로 되돌리지 않게, 열었을 때의 값과 비교한다
  const [initial] = useState(student);
  const { mutate, isPending, error } = useUpdateStudent(student.id);
  const { control, handleSubmit, draftNotice, discardDraft } = useDraftForm<StudentInfoFormValues>({
    drafts,
    draftKey: student.id,
    resolver: zodResolver(studentInfoFormSchema),
    mode: 'onBlur',
    defaultValues: {
      name: student.name,
      email: student.email,
      phone: student.phone ? formatPhone(student.phone) : '',
    },
  });
  const [name, email, phone] = useWatch({ control, name: ['name', 'email', 'phone'] });
  const hasChanges = Object.keys(createStudentChanges(initial, { name, email, phone })).length > 0;

  const save = (values: StudentInfoFormValues) =>
    mutate(createStudentChanges(initial, values), {
      onSuccess: () => {
        discardDraft();
        onClose();
      },
    });

  return (
    <ModalTemplate
      isPending={isPending}
      title="정보 수정"
      actions={
        <>
          <Button type="submit" form={formId} disabled={isPending || !hasChanges}>
            {isPending ? '저장 중…' : '저장'}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            취소
          </Button>
        </>
      }
    >
      {draftNotice}
      <form id={formId} onSubmit={handleSubmit(save)} noValidate className="flex flex-col gap-20">
        <TextField control={control} name="name" label="이름" required />
        <TextField control={control} name="email" label="이메일" type="email" required />
        <TextField
          control={control}
          name="phone"
          label="전화번호"
          type="tel"
          placeholder="010-1234-5678"
        />
        <FieldError message={error?.message} />
      </form>
    </ModalTemplate>
  );
};
