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

import { ACCEPTANCE_CANCEL_TYPE_LABELS } from '@/lib/constants';
import {
  cancelAcceptanceRequestSchema,
  type CancelAcceptanceRequest,
} from '@/lib/schema/applications';

const TYPE_OPTIONS = Object.entries(ACCEPTANCE_CANCEL_TYPE_LABELS).map(([value, label]) => ({
  value,
  label,
}));

type CancelAcceptanceModalProps = {
  applicationId: string;
  email: string;
  isPending: boolean;
  /** 확정 대기가 아니면 true */
  isDisabled: boolean;
  errorMessage?: string;
  /** 닫아도 남길 내용. 부모의 useState<FormDrafts>를 넘긴다 */
  drafts: FormDraftState;
  onConfirm: (values: CancelAcceptanceRequest) => void;
  onClose: () => void;
};

/** 합격 취소 모달 (ADM-08). useModal의 내용으로 쓴다 */
export const CancelAcceptanceModal = ({
  applicationId,
  email,
  isPending,
  isDisabled,
  errorMessage,
  drafts,
  onConfirm,
  onClose,
}: CancelAcceptanceModalProps) => {
  const formId = useId();
  const { control, handleSubmit, draftNotice } = useDraftForm<CancelAcceptanceRequest>({
    drafts,
    draftKey: applicationId,
    resolver: zodResolver(cancelAcceptanceRequestSchema),
    mode: 'onBlur',
    defaultValues: { type: 'DECLINED', memo: '' },
  });

  return (
    <ModalTemplate
      // 긴 이메일이 카드 밖으로 나가지 않게 한다
      className="w-520 wrap-break-word"
      isPending={isPending}
      title="합격 취소"
      description={`${email}로 합격 취소 안내가 발송됩니다. 취소하면 되돌릴 수 없고, 같은 이메일로 이 기수에 다시 신청할 수 없습니다.`}
      actions={
        <>
          <Button type="submit" form={formId} variant="danger" disabled={isPending || isDisabled}>
            {isPending ? '처리 중…' : '합격 취소'}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            닫기
          </Button>
        </>
      }
    >
      {draftNotice}
      <form
        id={formId}
        onSubmit={handleSubmit(onConfirm)}
        noValidate
        className="flex flex-col gap-20"
      >
        <RadioGroupField
          control={control}
          name="type"
          label="구분"
          required
          options={TYPE_OPTIONS}
        />
        <TextareaField
          control={control}
          name="memo"
          label="메모"
          maxLength={200}
          placeholder="메모를 입력하세요"
        />
        <FieldError message={errorMessage} />
      </form>
    </ModalTemplate>
  );
};
