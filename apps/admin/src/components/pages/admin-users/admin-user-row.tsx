import { Badge, type NoticeProps } from '@repo/ui';

import type { AdminUser } from '@/lib/schema/admin-users';

import { AdminUserActiveButton } from './admin-user-active-button';
import { AdminUserDeleteButton } from './admin-user-delete-button';
import { AdminUserPasswordButton } from './admin-user-password-button';
import { AdminUserRoleButton } from './admin-user-role-button';

const ROLE_TONES = { super_admin: 'dark', admin: 'brand', manager: 'neutral' } as const;

const getLockedReason = ({ isDemo, role }: AdminUser) => {
  if (isDemo) return '데모 계정은 변경할 수 없습니다';
  if (role === 'super_admin') return 'super_admin은 변경할 수 없습니다';
  return undefined;
};

type AdminUserRowProps = { user: AdminUser; onNotice: (notice?: NoticeProps) => void };

export const AdminUserRow = ({ user, onNotice }: AdminUserRowProps) => {
  const lockedReason = getLockedReason(user);
  const isLocked = Boolean(lockedReason);

  return (
    <tr className="border-t border-border-divider">
      <td className="truncate py-12 pr-12 pl-20 font-bold text-text-primary" title={user.name}>
        {user.name}
      </td>
      <td className="truncate px-12 py-12" title={user.email}>
        {user.email}
      </td>
      <td className="px-12 py-12">
        <Badge tone={ROLE_TONES[user.role]} size="table" className="w-96">
          {user.role}
        </Badge>
      </td>
      <td className="px-12 py-12">
        <Badge tone={user.active ? 'success' : 'neutral'} size="table">
          {user.active ? '활성' : '비활성'}
        </Badge>
      </td>
      <td className="px-12 py-12">
        {/* 비활성 버튼은 마우스 이벤트를 받지 않아 이유를 감싼 요소에 둔다 */}
        <div className="flex gap-8" title={lockedReason}>
          <AdminUserRoleButton user={user} disabled={isLocked} onNotice={onNotice} />
          <AdminUserActiveButton user={user} disabled={isLocked} onNotice={onNotice} />
          <AdminUserPasswordButton user={user} disabled={isLocked} />
          <AdminUserDeleteButton user={user} disabled={isLocked} onNotice={onNotice} />
        </div>
      </td>
    </tr>
  );
};
