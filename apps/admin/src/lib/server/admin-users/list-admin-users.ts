import 'server-only';

import { auth } from '@/lib/auth';
import type { AdminUser } from '@/lib/schema/admin-users';

import { toAdminUser } from './admin-users';

/** 관리자 목록 (02번, 생성순). GET /api/admin-users와 관리자 계정 화면이 함께 쓴다. 권한은 부르는 쪽이 확인한다 */
export const listAdminUsers = async (headers: Headers): Promise<AdminUser[]> => {
  const { users } = await auth.api.listUsers({
    headers,
    // shortcut: Better Auth 기본 상한이 100명이라 1000으로 올림. 관리자가 1000명을 넘으면 페이지를 만든다
    query: { sortBy: 'createdAt', sortDirection: 'asc', limit: 1000 },
  });
  // 삭제한 계정은 목록에 없다 (02번 "관리자 계정 삭제"). listUsers 타입에는 추가 필드가 없어 넓혀 읽는다
  return users.filter((user) => !(user as { deletedAt?: Date | null }).deletedAt).map(toAdminUser);
};
