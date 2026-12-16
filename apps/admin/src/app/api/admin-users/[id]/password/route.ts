import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { auth, requireAdmin } from '@/lib/auth';
import { setAdminPasswordRequestSchema } from '@/lib/schema/admin-users';
import { findEditableAdminUser } from '@/lib/server/admin-users';
import { recordAudit } from '@/lib/server/audit';

// POST /api/admin-users/[id]/password (02번): 하위 계정 비밀번호 변경. super_admin만,
// 확인 순서는 PATCH와 같다(404 → 데모 403 → super_admin 대상 403).
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  body: setAdminPasswordRequestSchema,
  response: dataResponse(okSchema),
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, ['super_admin']);
    const { headers } = request;
    const { id: userId, name } = await findEditableAdminUser(params.id);
    await auth.api.setUserPassword({ headers, body: { userId, newPassword: body.newPassword } });
    // SPEC: 02 PM 결정(2026-12-14) 대상 계정의 모든 세션을 끊는다. setUserPassword는 세션을 끊지 않아 이어서 부른다
    await auth.api.revokeUserSessions({ headers, body: { userId } });
    await recordAudit(admin, {
      action: 'ADMIN_USER',
      targetId: userId,
      summary: `관리자 계정 1개 비밀번호 변경 (${name})`,
    });
    return { data: { ok: true as const } };
  },
});
