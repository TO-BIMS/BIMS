import { ApiError, createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';
import { z } from 'zod';

import { auth, requireAdmin } from '@/lib/auth';
import { adminUserSchema, createAdminUserRequestSchema } from '@/lib/schema/admin-users';
import { mapBetterAuthError, toAdminUser } from '@/lib/server/admin-users';
import { recordAudit } from '@/lib/server/audit';

// GET /api/admin-users (02번): 관리자 목록. 생성순, 페이지 없음. super_admin만.
export const GET = createRouteHandler({
  response: dataResponse(z.array(adminUserSchema)),
  handler: async ({ request }) => {
    await requireAdmin(request.headers, ['super_admin']);
    const { users } = await auth.api.listUsers({
      headers: request.headers,
      // shortcut: Better Auth 기본 상한이 100명이라 1000으로 올림. 관리자가 1000명을 넘으면 페이지를 만든다
      query: { sortBy: 'createdAt', sortDirection: 'asc', limit: 1000 },
    });
    // 삭제한 계정은 목록에 없다 (02번 "관리자 계정 삭제"). listUsers 타입에는 추가 필드가 없어 넓혀 읽는다
    return {
      data: users
        .filter((user) => !(user as { deletedAt?: Date | null }).deletedAt)
        .map(toAdminUser),
    };
  },
});

// POST /api/admin-users (02번): admin·manager 계정 생성. isDemo는 항상 false(input: false라 요청으로 못 바꾼다).
export const POST = createRouteHandler({
  body: createAdminUserRequestSchema,
  response: dataResponse(adminUserSchema),
  status: 201,
  handler: async ({ request, body }) => {
    const admin = await requireAdmin(request.headers, ['super_admin']);
    try {
      const { user } = await auth.api.createUser({
        headers: request.headers,
        body: { email: body.email, name: body.name, role: body.role, password: body.tempPassword },
      });
      await recordAudit(admin, {
        action: 'ADMIN_USER',
        targetId: user.id,
        summary: `관리자 계정 1개 생성 (${user.name})`,
      });
      return { data: toAdminUser(user) };
    } catch (error) {
      throw mapBetterAuthError(
        error,
        'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL',
        new ApiError(409, 'EMAIL_TAKEN', '이미 사용 중인 이메일입니다.'),
      );
    }
  },
});
