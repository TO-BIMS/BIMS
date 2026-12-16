import 'server-only';

import { ApiError, apiErrors } from '@repo/api';
import type { AdminRole } from '@repo/db/constants';
import { isAPIError } from 'better-auth/api';

import { auth } from '@/lib/auth';
import type { AdminUser } from '@/lib/schema/admin-users';

// 02번 관리자 계정 API의 공통 처리. Better Auth admin 플러그인 결과를 AdminUser 모양으로 바꾼다.

type BetterAuthAdminUser = {
  id: string;
  email: string;
  name: string;
  role?: string | null;
  isDemo?: boolean | null;
  banned?: boolean | null;
  /** 삭제한 계정(이름만 남김). 목록에서 빼고 대상 API는 404 */
  deletedAt?: Date | null;
  createdAt: Date;
};

export const toAdminUser = (user: BetterAuthAdminUser): AdminUser => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role as AdminRole,
  isDemo: user.isDemo ?? false,
  active: !user.banned,
  createdAt: user.createdAt.toISOString(),
});

export const findAdminUser = async (id: string) => {
  const ctx = await auth.$context;
  return (await ctx.internalAdapter.findUserById(id)) as BetterAuthAdminUser | null;
};

/** 대상 계정을 찾고, 바꿀 수 없는 계정이면 막는다(없음·삭제됨 404 → 데모 → super_admin 순서) */
// SPEC: 02 PM 결정(2026-12-16) 삭제된 계정은 PATCH·비밀번호 변경·삭제 모두 없는 계정처럼 404
export const findEditableAdminUser = async (id: string) => {
  const user = await findAdminUser(id);
  if (!user || user.deletedAt) {
    throw apiErrors.notFound();
  }
  if (user.isDemo) {
    throw apiErrors.demoAccountLocked();
  }
  if (user.role === 'super_admin') {
    throw apiErrors.forbidden();
  }
  return user;
};

/** Better Auth 에러 중 code가 같은 것만 우리 에러로 바꾸고, 나머지는 그대로 던진다 */
export const mapBetterAuthError = (error: unknown, code: string, mapped: ApiError) => {
  if (isAPIError(error) && error.body?.code === code) {
    return mapped;
  }
  return error;
};
