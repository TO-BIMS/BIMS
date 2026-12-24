'use client';

import { Button, type NoticeProps } from '@repo/ui';

import { useUpdateAdminUser } from '@/hooks/admin-users';
import type { AdminUser } from '@/lib/schema/admin-users';

type AdminUserActiveButtonProps = {
  user: AdminUser;
  disabled: boolean;
  onNotice: (notice?: NoticeProps) => void;
};

/** 되돌릴 수 있어 확인창 없이 바로 바꾼다 (ADM-21) */
export const AdminUserActiveButton = ({ user, disabled, onNotice }: AdminUserActiveButtonProps) => {
  const { mutate, isPending } = useUpdateAdminUser(user.id);

  const toggleActive = () => {
    onNotice();
    mutate(
      { active: !user.active },
      { onError: (error) => onNotice({ tone: 'error', title: error.message }) },
    );
  };

  return (
    <Button
      variant="secondary"
      size="table"
      className="w-88"
      disabled={disabled || isPending}
      onClick={toggleActive}
    >
      {user.active ? '비활성화' : '활성화'}
    </Button>
  );
};
