import { ADMIN_ROLES, type AdminRole } from '@repo/db/constants';

/** 허용 역할 목록에 들어 있는지 (순수 함수, 테스트 대상). allowed가 없으면 모든 관리자 역할 허용 */
export const hasAdminRole = (
  role: string | null | undefined,
  allowed: readonly AdminRole[] = ADMIN_ROLES,
): role is AdminRole => Boolean(role) && allowed.includes(role as AdminRole);
