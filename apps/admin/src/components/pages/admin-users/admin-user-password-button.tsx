'use client';

import { Button, useModal } from '@repo/ui';

import type { AdminUser } from '@/lib/schema/admin-users';

import { AdminUserPasswordModal } from './admin-user-password-modal';

type AdminUserPasswordButtonProps = { user: AdminUser; disabled: boolean };

export const AdminUserPasswordButton = ({ user, disabled }: AdminUserPasswordButtonProps) => {
  const { open, modal } = useModal((close) => (
    <AdminUserPasswordModal user={user} onClose={close} />
  ));

  return (
    <>
      <Button variant="secondary" size="table" className="w-88" disabled={disabled} onClick={open}>
        비밀번호 변경
      </Button>
      {modal}
    </>
  );
};
