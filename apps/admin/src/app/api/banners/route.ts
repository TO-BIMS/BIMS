import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminBannerSchema, bannerRequestSchema } from '@/lib/schema/banners';
import { recordAudit } from '@/lib/server/audit';
import { createBanner, listAdminBanners } from '@/lib/server/cms';

// GET /api/banners (09번 admin): admin+. 비활성 포함, order 순
export const GET = createRouteHandler({
  response: dataResponse(z.array(adminBannerSchema)),
  handler: async ({ request }) => {
    await requireAdmin(request.headers, ['super_admin', 'admin']);
    return { data: await listAdminBanners() };
  },
});

// POST /api/banners (09번 admin): admin+. 최대 8장
export const POST = createRouteHandler({
  body: bannerRequestSchema,
  response: dataResponse(adminBannerSchema),
  status: 201,
  handler: async ({ request, body }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const data = await createBanner(body);
    await recordAudit(admin, { action: 'CMS', targetId: data.id, summary: '배너 1개 등록' });
    return { data };
  },
});
