import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { rolePermissionsSchema } from '@/lib/schema/role-permissions';
import { recordAudit } from '@/lib/server/audit';
import { getRolePermissions, saveRolePermissions } from '@/lib/server/role-permissions';

// GET /api/role-permissions (21번): super_admin만. 저장된 값이 없으면 기본값
export const GET = createRouteHandler({
  response: dataResponse(rolePermissionsSchema),
  handler: async ({ request }) => {
    await requireAdmin(request.headers, 'super_admin');
    return { data: await getRolePermissions() };
  },
});

// PUT /api/role-permissions (21번): super_admin만. 전체 교체
export const PUT = createRouteHandler({
  body: rolePermissionsSchema,
  response: dataResponse(rolePermissionsSchema),
  handler: async ({ request, body }) => {
    const admin = await requireAdmin(request.headers, 'super_admin');
    const targetId = await saveRolePermissions(body, admin.session.user.id);
    await recordAudit(admin, { action: 'SETTINGS', targetId, summary: '역할별 권한 변경' });
    return { data: body };
  },
});
