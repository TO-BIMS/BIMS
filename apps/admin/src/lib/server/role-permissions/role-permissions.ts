import 'server-only';

import { connectDB, OperationSettings } from '@repo/db';
import {
  ADMIN_PERMISSIONS,
  DEFAULT_ROLE_PERMISSIONS,
  type AdminPermission,
  type AdminRole,
} from '@repo/db/constants';
import { cache } from 'react';

import type { RolePermissions } from '@/lib/schema/role-permissions';

/** 권한 하나, 여러 개(하나라도 있으면 통과), super_admin 전용. 없으면 모든 관리자 (21번) */
export type AdminAccess = AdminPermission | readonly AdminPermission[] | 'super_admin';

const KEY = { key: 'default' } as const;

/** 저장한 적이 없으면 기본값. 한 요청 안에서만 다시 쓰므로, 바꾸면 다음 요청부터 적용된다 (21번) */
export const getRolePermissions = cache(async (): Promise<RolePermissions> => {
  await connectDB();
  const saved = await OperationSettings.findOne(KEY).lean();
  const { admin, manager } = saved?.rolePermissions ?? DEFAULT_ROLE_PERMISSIONS;
  return { admin, manager };
});

/** 역할별 권한 전체 교체. 감사 로그의 대상으로 쓸 문서 id를 돌려준다 */
export const saveRolePermissions = async (rolePermissions: RolePermissions, adminId: string) => {
  await connectDB();
  const saved = await OperationSettings.findOneAndUpdate(
    KEY,
    { $set: { rolePermissions, updatedBy: adminId } },
    { upsert: true, returnDocument: 'after' },
  );
  return String(saved._id);
};

export const getPermissionsOf = async (role: AdminRole): Promise<AdminPermission[]> =>
  role === 'super_admin' ? [...ADMIN_PERMISSIONS] : (await getRolePermissions())[role];

export const canAccess = async (role: AdminRole, access?: AdminAccess) => {
  if (role === 'super_admin' || !access) return true;
  if (access === 'super_admin') return false;
  const permissions = await getPermissionsOf(role);
  return [access].flat().some((permission) => permissions.includes(permission));
};
