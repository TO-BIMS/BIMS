import 'server-only';

import { auth, type AdminSession } from './auth';
import type { AdminRole } from './permissions';

// 관리자 세션 헬퍼 (docs/specs/00-conventions.md "인증·권한 헬퍼").
// Route Handler에서: const result = await requireAdmin(request.headers, ['super_admin']); if (!result.ok) return result.response;

export { auth, adminAuthHandler, type AdminSession } from './auth';
export { ADMIN_ROLES, type AdminRole } from './permissions';

export type AdminSessionResult =
  { ok: true; session: AdminSession; role: AdminRole } | { ok: false; response: Response };

const errorResponse = (status: 401 | 403, code: string, message: string): Response =>
  Response.json({ error: { code, message } }, { status });

/** 관리자 세션. 없으면 null */
export const getAdminSession = async (headers: Headers): Promise<AdminSession | null> =>
  auth.api.getSession({ headers });

/** 관리자 세션이 없으면 401, roles가 있고 역할이 맞지 않으면 403 */
export const requireAdmin = async (
  headers: Headers,
  allowed?: readonly AdminRole[],
): Promise<AdminSessionResult> => {
  const session = await getAdminSession(headers);
  if (!session) {
    return { ok: false, response: errorResponse(401, 'UNAUTHENTICATED', '로그인이 필요합니다.') };
  }

  const role = session.user.role as AdminRole;
  if (allowed && !allowed.includes(role)) {
    return { ok: false, response: errorResponse(403, 'FORBIDDEN', '권한이 없습니다.') };
  }

  return { ok: true, session, role };
};
