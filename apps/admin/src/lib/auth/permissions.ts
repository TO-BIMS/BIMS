import { createAccessControl } from 'better-auth/plugins/access';
import { adminAc, defaultStatements } from 'better-auth/plugins/admin/access';

// 관리자 역할 (docs/specs/00-conventions.md "역할"). 관리자 계정 생성·역할 부여는 super_admin만(02번).
// 메뉴별 권한은 각 Route Handler의 requireAdmin(roles)로 확인한다.

export const ADMIN_ROLES = ['super_admin', 'admin', 'manager'] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const ac = createAccessControl(defaultStatements);

export const roles = {
  super_admin: ac.newRole(adminAc.statements),
  admin: ac.newRole({ user: [], session: [] }),
  manager: ac.newRole({ user: [], session: [] }),
};
