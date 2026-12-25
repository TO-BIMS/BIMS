'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button, FieldError, ModalTemplate, RadioGroupField, TextField } from '@repo/ui';
import { useForm } from 'react-hook-form';

import { ApiError } from '@/api/core';
import { useCreateAdminUser } from '@/hooks/admin-users';
import { ADMIN_PASSWORD_HINT } from '@/lib/constants';
import {
  createAdminUserRequestSchema,
  type CreateAdminUserRequest,
} from '@/lib/schema/admin-users';

import { AdminUserDoneModal } from './admin-user-done-modal';

const FORM_ID = 'admin-user-create-form';

const ROLE_OPTIONS = [
  { value: 'admin', label: 'admin' },
  { value: 'manager', label: 'manager' },
];

const isEmailTaken = (error: unknown) => error instanceof ApiError && error.code === 'EMAIL_TAKEN';

export const AdminUserCreateModal = ({ onClose }: { onClose: () => void }) => {
  const { mutate, isPending, isSuccess, error } = useCreateAdminUser();
  const { control, handleSubmit, setError } = useForm<CreateAdminUserRequest>({
    resolver: zodResolver(createAdminUserRequestSchema),
    mode: 'onBlur',
    defaultValues: { email: '', name: '', role: 'manager', tempPassword: '' },
  });

  const create = (values: CreateAdminUserRequest) =>
    mutate(values, {
      onError: (createError) => {
        if (isEmailTaken(createError)) setError('email', { message: createError.message });
      },
    });

  if (isSuccess) {
    return (
      <AdminUserDoneModal
        title="생성 완료"
        message="관리자 계정을 생성했습니다. 초기 비밀번호는 담당자에게 직접 전달해 주세요."
        onClose={onClose}
      />
    );
  }

  return (
    <ModalTemplate
      isPending={isPending}
      className="w-520"
      title="관리자 생성"
      actions={
        <>
          <Button type="submit" form={FORM_ID} disabled={isPending}>
            {isPending ? '생성 중…' : '생성'}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            취소
          </Button>
        </>
      }
    >
      <form
        id={FORM_ID}
        onSubmit={handleSubmit(create)}
        noValidate
        className="flex flex-col gap-20"
      >
        <TextField
          control={control}
          name="email"
          label="이메일"
          type="email"
          required
          placeholder="new-m@example.com"
          autoComplete="off"
        />
        <TextField
          control={control}
          name="name"
          label="이름"
          required
          placeholder="BE 매니저"
          autoComplete="off"
        />
        <RadioGroupField
          control={control}
          name="role"
          label="역할"
          required
          options={ROLE_OPTIONS}
        />
        <TextField
          control={control}
          name="tempPassword"
          label="초기 비밀번호"
          type="password"
          required
          placeholder="초기 비밀번호"
          description={ADMIN_PASSWORD_HINT}
          autoComplete="new-password"
        />
        {/* 이메일 중복은 이메일 칸에 붙으므로 그 밖의 실패만 여기에 보여 준다 */}
        {!isEmailTaken(error) && <FieldError message={error?.message} />}
      </form>
    </ModalTemplate>
  );
};
