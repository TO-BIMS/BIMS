import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { operationSettingsSchema } from '@/lib/schema/settings';
import { recordAudit } from '@/lib/server/audit';
import { getOperationSettings, saveOperationSettings } from '@/lib/server/settings';

// GET /api/settings (20번): super_admin만. 저장된 값이 없으면 기본값
export const GET = createRouteHandler({
  response: dataResponse(operationSettingsSchema),
  handler: async ({ request }) => {
    await requireAdmin(request.headers, ['super_admin']);
    return { data: await getOperationSettings() };
  },
});

// PUT /api/settings (20번): super_admin만. 전체 교체
export const PUT = createRouteHandler({
  body: operationSettingsSchema,
  response: dataResponse(operationSettingsSchema),
  handler: async ({ request, body }) => {
    const admin = await requireAdmin(request.headers, ['super_admin']);
    const targetId = await saveOperationSettings(body, admin.session.user.id);
    await recordAudit(admin, { action: 'SETTINGS', targetId, summary: '운영 설정 변경' });
    return { data: body };
  },
});
