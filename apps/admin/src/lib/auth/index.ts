import 'server-only';

import { apiErrors } from '@repo/api';
import { connectDB } from '@repo/db';
import type { AdminRole } from '@repo/db/constants';
import { headers as getHeaders } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';

import { canAccess, type AdminAccess } from '@/lib/server/role-permissions';

import { auth, type AdminSession } from './auth';
import { hasAdminRole } from './has-admin-role';

// 관리자 세션 헬퍼 (docs/specs/00-conventions.md "인증·권한 헬퍼", 03번 admin).
// 실패하면 ApiError를 던지고, createRouteHandler(@repo/api)가 00번 실패 응답으로 바꾼다.
// Route Handler에서: const { session, role } = await requireAdmin(request.headers, 'CMS');

export { auth, adminAuthHandler, type AdminSession } from './auth';
export { hasAdminRole } from './has-admin-role';
export { ADMIN_ROLES, type AdminRole } from './permissions';

export type AdminContext = { session: AdminSession; role: AdminRole };

/** 관리자 세션. 없으면 null. layout과 page가 함께 불러도 요청 하나에 한 번만 조회한다 */
export const getAdminSession = cache(async (headers: Headers): Promise<AdminSession | null> => {
  // 첫 연결이 실패한 client는 connect()를 다시 불러야 회복한다. Better Auth는 부르지 않으므로 먼저 연결한다
  await connectDB();
  return auth.api.getSession({ headers });
});

/**
 * 관리자 세션이 없으면 401 UNAUTHENTICATED, 역할에 access 권한이 없으면 403 FORBIDDEN.
 * access를 생략하면 모든 관리자 허용. API별 권한은 21번 표를 따른다.
 */
export const requireAdmin = async (
  headers: Headers,
  access?: AdminAccess,
): Promise<AdminContext> => {
  const session = await getAdminSession(headers);
  if (!session) {
    throw apiErrors.unauthenticated();
  }
  const { role } = session.user;
  if (!hasAdminRole(role) || !(await canAccess(role, access))) {
    throw apiErrors.forbidden();
  }
  return { session, role };
};

/**
 * page.tsx용. 세션이 없으면 로그인 화면으로, 권한이 없으면 대시보드로 보낸다 (03번·21번).
 * access를 생략하면 모든 관리자 허용. 데이터를 미리 가져오기 전에 부른다. 대시보드는 권한이 없을 때 가는 곳이라 쓰지 않는다
 */
export const requirePageAccess = async (access?: AdminAccess): Promise<AdminContext> => {
  const session = await getAdminSession(await getHeaders());
  if (!session) redirect('/login');
  const { role } = session.user;
  if (!hasAdminRole(role) || !(await canAccess(role, access))) redirect('/');
  return { session, role };
};
