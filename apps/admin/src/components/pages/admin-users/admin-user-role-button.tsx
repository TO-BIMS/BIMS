'use client';

import { Button, ModalTemplate, useModal, type NoticeProps } from '@repo/ui';

import { ModalCancelButton } from '@/components/ui';
import { useUpdateAdminUser } from '@/hooks/admin-users';
import type { AdminUser } from '@/lib/schema/admin-users';

type AdminUserRoleButtonProps = {
  user: AdminUser;
  disabled: boolean;
  onNotice: (notice?: NoticeProps) => void;
};

export const AdminUserRoleButton = ({ user, disabled, onNotice }: AdminUserRoleButtonProps) => {
  const { mutate, isPending } = useUpdateAdminUser(user.id);
  const nextRole = user.role === 'admin' ? 'manager' : 'admin';
  const nextRoleText = nextRole === 'admin' ? 'admin으로' : 'manager로';

  const { open, modal } = useModal((close) => {
    const changeRole = () => {
      onNotice();
      mutate(
        { role: nextRole },
        {
          onError: (error) => onNotice({ tone: 'error', title: error.message }),
          onSettled: close,
        },
      );
    };

    return (
      <ModalTemplate
        isPending={isPending}
        className="w-520"
        title="역할 변경"
        description={`${user.name} 계정의 역할을 ${user.role}에서 ${nextRoleText} 변경하시겠습니까? 권한이 바로 바뀝니다.`}
        actions={
          <>
            <Button onClick={changeRole} disabled={isPending}>
              변경
            </Button>
            <ModalCancelButton onClick={close} disabled={isPending} />
          </>
        }
      />
    );
  });

  return (
    <>
      <Button
        variant="secondary"
        size="table"
        className="w-88"
        disabled={disabled || isPending}
        onClick={open}
      >
        역할 변경
      </Button>
      {modal}
    </>
  );
};
