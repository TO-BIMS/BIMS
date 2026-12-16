import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { auth, requireAdmin } from '@/lib/auth';
import { adminUserSchema, updateAdminUserRequestSchema } from '@/lib/schema/admin-users';
import {
  deleteAdminUser,
  findAdminUser,
  findEditableAdminUser,
  toAdminUser,
} from '@/lib/server/admin-users';

// PATCH /api/admin-users/[id] (02번): 역할·활성 변경. super_admin만, super_admin·데모 계정 대상은 403.
export const PATCH = createRouteHandler({
  params: z.object({ id: idParam }),
  body: updateAdminUserRequestSchema,
  response: dataResponse(adminUserSchema),
  handler: async ({ request, params, body }) => {
    await requireAdmin(request.headers, ['super_admin']);
    const { headers } = request;
    const userId = (await findEditableAdminUser(params.id)).id;
    if (body.role) {
      await auth.api.setRole({ headers, body: { userId, role: body.role } });
    }
    // 비활성화 = Better Auth ban(그 계정의 세션도 끊긴다)
    if (body.active === false) {
      await auth.api.banUser({ headers, body: { userId } });
    }
    if (body.active === true) {
      await auth.api.unbanUser({ headers, body: { userId } });
    }
    const updated = await findAdminUser(userId);
    return { data: toAdminUser(updated!) };
  },
});

// DELETE /api/admin-users/[id] (02번 "관리자 계정 삭제"): super_admin만.
// 확인 순서는 PATCH와 같다(없음·삭제됨 404 → 데모 403 → super_admin 대상 403).
export const DELETE = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(okSchema),
  handler: async ({ request, params }) => {
    await requireAdmin(request.headers, ['super_admin']);
    return { data: await deleteAdminUser(params.id) };
  },
});
