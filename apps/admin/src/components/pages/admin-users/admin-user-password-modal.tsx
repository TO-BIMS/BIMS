'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button, FieldError, ModalTemplate, TextField } from '@repo/ui';
import { useId } from 'react';
import { useForm } from 'react-hook-form';

import { useSetAdminPassword } from '@/hooks/admin-users';
import { ADMIN_PASSWORD_HINT } from '@/lib/constants';
import {
  adminPasswordFormSchema,
  type AdminPasswordFormValues,
  type AdminUser,
} from '@/lib/schema/admin-users';

import { AdminUserDoneModal } from './admin-user-done-modal';

type AdminUserPasswordModalProps = { user: AdminUser; onClose: () => void };

export const AdminUserPasswordModal = ({ user, onClose }: AdminUserPasswordModalProps) => {
  const formId = useId();
  const { mutate, isPending, isSuccess, error } = useSetAdminPassword(user.id);
  const { control, handleSubmit } = useForm<AdminPasswordFormValues>({
    resolver: zodResolver(adminPasswordFormSchema),
    mode: 'onBlur',
    defaultValues: { newPassword: '', newPasswordConfirm: '' },
  });

  if (isSuccess) {
    return (
      <AdminUserDoneModal
        title="비밀번호 변경 완료"
        message="비밀번호를 변경했습니다. 이 계정은 모든 기기에서 로그아웃됩니다. 새 비밀번호를 담당자에게 직접 전달해 주세요."
        onClose={onClose}
      />
    );
  }

  return (
    <ModalTemplate
      isPending={isPending}
      className="w-520"
      title="비밀번호 변경"
      actions={
        <>
          <Button type="submit" form={formId} disabled={isPending}>
            {isPending ? '변경 중…' : '변경'}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            취소
          </Button>
        </>
      }
    >
      <dl className="rounded-md bg-bg-subtle px-14 py-12 text-14 leading-[20px]">
        <dt className="text-13 text-text-secondary">대상</dt>
        <dd className="mt-4 break-all text-text-body">
          <strong className="text-text-primary">{user.name}</strong> ({user.email})
        </dd>
      </dl>
      <form
        id={formId}
        onSubmit={handleSubmit(({ newPassword }) => mutate(newPassword))}
        noValidate
        className="flex flex-col gap-20"
      >
        <TextField
          control={control}
          name="newPassword"
          label="새 비밀번호"
          type="password"
          required
          placeholder="새 비밀번호"
          description={ADMIN_PASSWORD_HINT}
          autoComplete="new-password"
        />
        <TextField
          control={control}
          name="newPasswordConfirm"
          label="새 비밀번호 확인"
          type="password"
          required
          placeholder="새 비밀번호를 한 번 더 입력하세요"
          autoComplete="new-password"
        />
        <FieldError message={error?.message} />
      </form>
    </ModalTemplate>
  );
};
