import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminBannerSchema, bannerOrderRequestSchema } from '@/lib/schema/banners';
import { recordAudit } from '@/lib/server/audit';
import { saveBannerOrder } from '@/lib/server/cms';

// PUT /api/banners/order (09번 admin): admin+. 모든 배너의 순서를 한 번에 저장
export const PUT = createRouteHandler({
  body: bannerOrderRequestSchema,
  response: dataResponse(z.array(adminBannerSchema)),
  handler: async ({ request, body }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const data = await saveBannerOrder(body.ids);
    await recordAudit(admin, { action: 'CMS', summary: '배너 순서 변경' });
    return { data };
  },
});
