import { ApiError, apiErrors, createRouteHandler } from '@repo/api';
import { dataResponse, okSchema } from '@repo/db/schemas';

import { auth, requireAdmin } from '@/lib/auth';
import { changeAdminPasswordRequestSchema } from '@/lib/schema/admin-users';
import { mapBetterAuthError } from '@/lib/server/admin-users';

// POST /api/admin-users/me/password (02번): 본인 비밀번호 변경. 데모 계정은 403.
export const POST = createRouteHandler({
  body: changeAdminPasswordRequestSchema,
  response: dataResponse(okSchema),
  handler: async ({ request, body }) => {
    const { session } = await requireAdmin(request.headers);
    if (session.user.isDemo) {
      throw apiErrors.demoAccountLocked();
    }
    try {
      await auth.api.changePassword({
        headers: request.headers,
        // SPEC: 02 PM 결정(2026-12-13) 다른 기기의 관리자 세션을 끊고 지금 기기는 유지한다
        body: { ...body, revokeOtherSessions: true },
      });
    } catch (error) {
      throw mapBetterAuthError(
        error,
        'INVALID_PASSWORD',
        new ApiError(400, 'INVALID_PASSWORD', '현재 비밀번호가 올바르지 않습니다.'),
      );
    }
    return { data: { ok: true as const } };
  },
});
