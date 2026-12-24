'use client';

import { Button, useModal } from '@repo/ui';

import { AdminUserCreateModal } from './admin-user-create-modal';

export const AdminUserCreateButton = () => {
  const { open, modal } = useModal((close) => <AdminUserCreateModal onClose={close} />);

  return (
    <>
      <Button onClick={open}>관리자 생성</Button>
      {modal}
    </>
  );
};
