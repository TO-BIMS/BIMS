'use client';

import { Button, ModalTemplate, useModal, type NoticeProps } from '@repo/ui';

import { ModalCancelButton } from '@/components/ui';
import { useDeleteAdminUser } from '@/hooks/admin-users';
import type { AdminUser } from '@/lib/schema/admin-users';

type AdminUserDeleteButtonProps = {
  user: AdminUser;
  disabled: boolean;
  onNotice: (notice?: NoticeProps) => void;
};

export const AdminUserDeleteButton = ({ user, disabled, onNotice }: AdminUserDeleteButtonProps) => {
  const { mutate, isPending } = useDeleteAdminUser();

  const { open, modal } = useModal((close) => {
    const remove = () => {
      onNotice();
      mutate(user.id, {
        onSuccess: () => onNotice({ tone: 'success', title: '계정을 삭제했습니다.' }),
        onError: (error) => onNotice({ tone: 'error', title: error.message }),
        onSettled: close,
      });
    };

    return (
      <ModalTemplate
        className="w-520"
        title="계정 삭제"
        description={`${user.name} 계정을 삭제하시겠습니까? 로그인할 수 없게 되고, 담당 기수에서 빠지며 연차·병가 일정이 삭제됩니다. 되돌릴 수 없습니다.`}
        actions={
          <>
            <Button variant="danger" onClick={remove} disabled={isPending}>
              삭제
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
        variant="dangerOutline"
        size="table"
        // SPEC: ADM-21 PM 결정(2026-12-24) 이 화면의 삭제 버튼만 테두리도 빨간색
        className="w-88 border-status-error-fg"
        disabled={disabled || isPending}
        onClick={open}
      >
        삭제
      </Button>
      {modal}
    </>
  );
};
