'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  DateField,
  FieldError,
  ModalTemplate,
  RadioGroupField,
  TextareaField,
  useDraftForm,
  type FormDraftState,
} from '@repo/ui';
import { useId } from 'react';
import { useWatch } from 'react-hook-form';

import { ApiError } from '@/api/core';
import { useBanMember } from '@/hooks/members';
import { banFormSchema, type BanFormValues } from '@/lib/schema/members';

const PERIOD_OPTIONS = [
  { value: 'UNLIMITED', label: '해제 시까지' },
  { value: 'DATE', label: '날짜 지정' },
];

type BanModalProps = {
  memberId: string;
  nickname: string;
  /** 닫아도 남길 내용. 부모의 useState<FormDrafts>를 넘긴다 */
  drafts: FormDraftState;
  onClose: () => void;
};

/** 회원 밴 모달. 게시판 관리(ADM-16)와 회원 관리(ADM-17)가 함께 쓴다 (10번). useModal의 내용으로 쓴다 */
export const BanModal = ({ memberId, nickname, drafts, onClose }: BanModalProps) => {
  const formId = useId();
  const { mutate, isPending, error } = useBanMember(memberId);
  const { control, handleSubmit, setError, draftNotice, discardDraft } =
    useDraftForm<BanFormValues>({
      drafts,
      draftKey: memberId,
      resolver: zodResolver(banFormSchema),
      mode: 'onBlur',
      defaultValues: { reason: '', period: 'UNLIMITED', expiresAt: '' },
    });
  const period = useWatch({ control, name: 'period' });

  const dateError = error instanceof ApiError ? error.fields?.expiresAt : undefined;

  const save = (values: BanFormValues) =>
    mutate(
      {
        reason: values.reason,
        expiresAt: values.period === 'DATE' ? values.expiresAt : undefined,
      },
      {
        onSuccess: () => {
          discardDraft();
          onClose();
        },
        onError: (banError) => {
          // 지난 날짜인지는 서버만 알 수 있다
          if (banError instanceof ApiError && banError.fields?.expiresAt) {
            setError('expiresAt', { message: banError.fields.expiresAt });
          }
        },
      },
    );

  return (
    <ModalTemplate
      isPending={isPending}
      className="w-520"
      title="회원 차단"
      actions={
        <>
          <Button type="submit" form={formId} variant="danger" disabled={isPending}>
            {isPending ? '처리 중…' : '회원 차단'}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            취소
          </Button>
        </>
      }
    >
      {draftNotice}
      <p className="text-15 leading-[22px] text-text-body">
        <strong className="text-text-primary">{nickname}</strong> 회원의 글 · 댓글 작성을 막습니다.
      </p>
      <form id={formId} onSubmit={handleSubmit(save)} noValidate className="flex flex-col gap-20">
        <TextareaField
          control={control}
          name="reason"
          label="사유"
          required
          maxLength={200}
          placeholder="사유를 입력하세요"
        />
        <RadioGroupField
          control={control}
          name="period"
          label="만료일"
          required
          options={PERIOD_OPTIONS}
        />
        <DateField
          control={control}
          name="expiresAt"
          label="날짜"
          // 숫자를 이어서 치면 연도가 6자리까지 들어가므로 4자리로 막는다
          max="9999-12-31"
          disabled={period === 'UNLIMITED'}
        />
        {/* 날짜 오류는 날짜 칸에 붙으므로 그 밖의 실패만 여기에 보여 준다 */}
        {!dateError && <FieldError message={error?.message} />}
      </form>
      <p className="text-13 leading-[18px] text-text-secondary">
        차단한 회원은 커뮤니티 글 · 댓글을 쓸 수 없고, 회원 관리에서 해제할 수 있습니다.
      </p>
    </ModalTemplate>
  );
};
