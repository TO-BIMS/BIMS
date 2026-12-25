'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button, FieldError, ModalTemplate, TextField } from '@repo/ui';
import { useRef } from 'react';
import { useForm } from 'react-hook-form';

import { ApiError } from '@/api/core';
import { withdrawFormSchema, type WithdrawRequest } from '@/lib/schema/me';

const FORM_ID = 'withdraw-form';

type WithdrawModalProps = {
  isPending: boolean;
  onClose: () => void;
  onSubmit: (request: WithdrawRequest) => Promise<unknown>;
};

/** WEB-14 회원 탈퇴 확인. useModal의 내용으로 쓴다 */
export const WithdrawModal = ({ isPending, onClose, onSubmit }: WithdrawModalProps) => {
  // 버튼이 막히기 전에 연달아 눌러도 한 번만 보낸다
  const isSubmittedRef = useRef(false);
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<WithdrawRequest>({
    resolver: zodResolver(withdrawFormSchema),
    mode: 'onBlur',
    defaultValues: { password: '' },
  });

  const submit = async (values: WithdrawRequest) => {
    if (isSubmittedRef.current) return;
    isSubmittedRef.current = true;
    try {
      await onSubmit(values);
    } catch (error) {
      isSubmittedRef.current = false;
      if (!(error instanceof ApiError)) throw error;
      const field = error.code === 'INVALID_PASSWORD' ? 'password' : 'root';
      setError(field, { message: error.message });
    }
  };

  return (
    <ModalTemplate
      isPending={isPending}
      title="회원 탈퇴"
      description="정말 탈퇴할까요? 글·댓글은 '탈퇴한 사용자'로 남고, 첨부 이미지와 프로필 이미지는 삭제됩니다. 탈퇴 후에는 되돌릴 수 없습니다."
      actions={
        <>
          {/* 버튼 줄은 모달 틀에 있어 form 속성으로 아래 폼을 제출한다 */}
          <Button type="submit" form={FORM_ID} variant="danger" disabled={isPending}>
            {isPending ? '탈퇴 중…' : '탈퇴하기'}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            취소
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit(submit)} noValidate className="flex flex-col gap-6">
        <TextField
          control={control}
          name="password"
          label="비밀번호"
          type="password"
          required
          placeholder="비밀번호를 다시 입력하세요"
          autoComplete="current-password"
        />
        <FieldError message={errors.root?.message} />
      </form>
    </ModalTemplate>
  );
};
