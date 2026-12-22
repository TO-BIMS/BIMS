import { createAccessControl } from 'better-auth/plugins/access';
import { adminAc, defaultStatements } from 'better-auth/plugins/admin/access';

// 관리자 역할 (docs/specs/00-conventions.md "역할"). 관리자 계정 생성·역할 부여는 super_admin만(02번).
// 메뉴별 권한은 각 Route Handler의 requireAdmin(headers, access)로 확인한다(21번).
// 역할 목록은 공용 상수(@repo/db/constants)를 그대로 쓴다(01번 데이터 모델과 같은 배열).
export { ADMIN_ROLES, type AdminRole } from '@repo/db/constants';

export const ac = createAccessControl(defaultStatements);

export const roles = {
  super_admin: ac.newRole(adminAc.statements),
  // SPEC: 02 PM 결정(2026-12-14) user 권한이 비어 있어 admin·manager는 /admin/set-user-password 등 admin 플러그인 경로에서 403
  admin: ac.newRole({ user: [], session: [] }),
  manager: ac.newRole({ user: [], session: [] }),
};
