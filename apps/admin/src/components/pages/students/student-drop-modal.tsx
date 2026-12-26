'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { DropType } from '@repo/db/constants';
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
import { useWatch } from 'react-hook-form';

import { useDropStudent } from '@/hooks/students';
import { DROP_TYPE_LABELS } from '@/lib/constants';
import {
  dropStudentRequestSchema,
  type AdminStudentDetail,
  type DropStudentRequest,
} from '@/lib/schema/students';

const TYPE_OPTIONS = Object.entries(DROP_TYPE_LABELS).map(([value, label]) => ({ value, label }));

const TYPE_GUIDES: Record<DropType, string> = {
  PRE_START: '기수 뱃지가 사라집니다. 출석 통계와 하차율에서 제외됩니다.',
  DROP_OUT: '기수 뱃지가 사라집니다. 지금까지의 출결은 통계와 보고서에 남습니다.',
};

type StudentDropModalProps = {
  student: AdminStudentDetail;
  /** 닫아도 남길 내용. 부모의 useState<FormDrafts>를 넘긴다 */
  drafts: FormDraftState;
  onClose: () => void;
};

/** DROP 처리 모달 (ADM-10). useModal의 내용으로 쓴다 */
export const StudentDropModal = ({ student, drafts, onClose }: StudentDropModalProps) => {
  const formId = useId();
  const { mutate, isPending, error } = useDropStudent(student.id);
  const { control, handleSubmit, draftNotice, discardDraft } = useDraftForm<DropStudentRequest>({
    drafts,
    draftKey: student.id,
    resolver: zodResolver(dropStudentRequestSchema, {
      error: (issue) =>
        issue.path?.[0] === 'type' ? '구분을 선택해 주세요.' : '사유를 입력해 주세요.',
    }),
    mode: 'onBlur',
    defaultValues: { reason: '' },
  });
  // 고르기 전에는 값이 없다
  const type: DropType | undefined = useWatch({ control, name: 'type' });

  const save = (values: DropStudentRequest) =>
    mutate(values, {
      onSuccess: () => {
        discardDraft();
        onClose();
      },
    });

  return (
    <ModalTemplate
      className="w-520 wrap-break-word"
      isPending={isPending}
      title="DROP 처리"
      description={`${student.name} 수강생을 DROP 처리합니다. 데이터는 지우지 않고 상태와 사유를 기록합니다.`}
      actions={
        <>
          <Button type="submit" form={formId} variant="danger" disabled={isPending}>
            {isPending ? '처리 중…' : 'DROP 처리'}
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
        <RadioGroupField
          control={control}
          name="type"
          label="구분"
          required
          options={TYPE_OPTIONS}
          description={type && TYPE_GUIDES[type]}
        />
        <TextareaField
          control={control}
          name="reason"
          label="사유"
          required
          maxLength={200}
          placeholder="사유를 입력하세요"
        />
        <FieldError message={error?.message} />
      </form>
    </ModalTemplate>
  );
};
