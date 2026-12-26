'use client';

import {
  ADMIN_PERMISSIONS,
  DEFAULT_ROLE_PERMISSIONS,
  type AdminPermission,
} from '@repo/db/constants';
import { Button, Notice } from '@repo/ui';
import { useState } from 'react';

import { ErrorState } from '@/components/ui';
import { useRolePermissions, useSaveRolePermissions } from '@/hooks/role-permissions';
import type { RolePermissions } from '@/lib/schema/role-permissions';
import { togglePermission } from '@/lib/utils/role-permissions';

import { RolePermissionTable } from './role-permission-table';

// 켠 순서는 상관없이 켜진 권한만 비교한다
const isSame = (a: RolePermissions, b: RolePermissions) =>
  ADMIN_PERMISSIONS.every(
    (permission) =>
      a.admin.includes(permission) === b.admin.includes(permission) &&
      a.manager.includes(permission) === b.manager.includes(permission),
  );

/** ADM-21 "역할별 권한" (21번) */
export const RolePermissionsSection = () => {
  const { data, isPending, isLoadingError, error, refetch } = useRolePermissions();
  const save = useSaveRolePermissions();
  // 저장하기 전에 바꾼 값. 없으면 저장된 값을 그대로 보여 준다
  const [draft, setDraft] = useState<RolePermissions>();

  if (isPending) {
    return <p className="text-15 text-text-secondary">역할별 권한을 불러오는 중입니다…</p>;
  }
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const value = draft ?? data;

  const edit = (next: RolePermissions) => {
    // 앞서 저장한 결과 안내를 지운다
    save.reset();
    setDraft(next);
  };

  const toggle = (role: keyof RolePermissions, permission: AdminPermission, checked: boolean) =>
    edit({ ...value, [role]: togglePermission(value[role], permission, checked) });

  return (
    <section
      aria-labelledby="role-permissions-title"
      className="flex flex-col gap-20 rounded-lg border-1 border-border-default bg-bg-surface p-24"
    >
      <div>
        <h2
          id="role-permissions-title"
          className="text-15 leading-[22px] font-bold text-text-primary"
        >
          역할별 권한
        </h2>
        <p className="mt-4 text-14 leading-[20px] text-text-secondary">
          저장하면 해당 역할의 모든 계정에 바로 적용됩니다.
        </p>
        <div role="status">
          {save.isSuccess && (
            <Notice tone="success" title="역할별 권한을 저장했습니다." className="mt-20" />
          )}
          {save.error && <Notice tone="error" title={save.error.message} className="mt-20" />}
        </div>
      </div>
      <RolePermissionTable value={value} disabled={save.isPending} onToggle={toggle} />
      <div className="flex justify-end gap-8">
        <Button
          disabled={save.isPending || isSame(value, data)}
          onClick={() => save.mutate(value, { onSuccess: () => setDraft(undefined) })}
        >
          {save.isPending ? '저장 중…' : '저장'}
        </Button>
        <Button
          variant="outline"
          disabled={save.isPending}
          onClick={() => edit(DEFAULT_ROLE_PERMISSIONS)}
        >
          기본값으로 되돌리기
        </Button>
      </div>
    </section>
  );
};
