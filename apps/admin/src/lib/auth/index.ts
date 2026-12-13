import 'server-only';

import { apiErrors } from '@repo/api';
import type { AdminRole } from '@repo/db/constants';

import { auth, type AdminSession } from './auth';
import { hasAdminRole } from './has-admin-role';

// 관리자 세션 헬퍼 (docs/specs/00-conventions.md "인증·권한 헬퍼", 03번 admin).
// 실패하면 ApiError를 던지고, createRouteHandler(@repo/api)가 00번 실패 응답으로 바꾼다.
// Route Handler에서: const { session, role } = await requireAdmin(request.headers, ['super_admin']);

export { auth, adminAuthHandler, type AdminSession } from './auth';
export { hasAdminRole } from './has-admin-role';
export { ADMIN_ROLES, type AdminRole } from './permissions';

export type AdminContext = { session: AdminSession; role: AdminRole };

/** 관리자 세션. 없으면 null */
export const getAdminSession = async (headers: Headers): Promise<AdminSession | null> =>
  auth.api.getSession({ headers });

/**
 * 관리자 세션이 없으면 401 UNAUTHENTICATED, 역할이 allowed에 없으면 403 FORBIDDEN.
 * allowed를 생략하면 세 역할(super_admin·admin·manager) 모두 허용. 메뉴별 역할은 각 기능 명세의 권한 표를 따른다.
 */
export const requireAdmin = async (
  headers: Headers,
  allowed?: readonly AdminRole[],
): Promise<AdminContext> => {
  const session = await getAdminSession(headers);
  if (!session) {
    throw apiErrors.unauthenticated();
  }
  const { role } = session.user;
  if (!hasAdminRole(role, allowed)) {
    throw apiErrors.forbidden();
  }
  return { session, role };
};
