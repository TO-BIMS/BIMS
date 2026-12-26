import { ADMIN_ROLES, type AdminRole } from '@repo/db/constants';

/** 관리자 역할인지. 무엇을 할 수 있는지는 역할 이름이 아니라 canAccess로 본다 (21번) */
export const hasAdminRole = (role: string | null | undefined): role is AdminRole =>
  ADMIN_ROLES.includes(role as AdminRole);
