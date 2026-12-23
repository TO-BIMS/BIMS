import 'server-only';

import type { AdminRole } from '@repo/db/constants';

import type { AdminSession } from '@/lib/auth';
import type { AdminMe } from '@/lib/schema/admin-users';
import { getPermissionsOf } from '@/lib/server/role-permissions';

/** 로그인한 관리자 본인 (02번 `AdminMe`). GET /api/admin-users/me와 공통 레이아웃이 함께 쓴다 */
export const getAdminMe = async (user: AdminSession['user'], role: AdminRole): Promise<AdminMe> => {
  const { id, email, name, isDemo } = user;
  const permissions = await getPermissionsOf(role);
  return { id, email, name, role, isDemo: isDemo ?? false, permissions };
};
