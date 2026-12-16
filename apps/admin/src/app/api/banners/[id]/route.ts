import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminBannerSchema, updateBannerRequestSchema } from '@/lib/schema/banners';
import { recordAudit } from '@/lib/server/audit';
import { deleteBanner, updateBanner } from '@/lib/server/cms';

// PATCH /api/banners/[id] (09번 admin): admin+. 보낸 필드만 바꾼다
export const PATCH = createRouteHandler({
  params: z.object({ id: idParam }),
  body: updateBannerRequestSchema,
  response: dataResponse(adminBannerSchema),
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const data = await updateBanner(params.id, body);
    const onlyActive = Object.keys(body).join() === 'isActive';
    const activeLabel = data.isActive ? '활성화' : '비활성화';
    await recordAudit(admin, {
      action: 'CMS',
      targetId: params.id,
      summary: `배너 1개 ${onlyActive ? activeLabel : '수정'}`,
    });
    return { data };
  },
});

// DELETE /api/banners/[id] (09번 admin): admin+. 이미지도 R2에서 지운다
export const DELETE = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(okSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const data = await deleteBanner(params.id);
    await recordAudit(admin, { action: 'CMS', targetId: params.id, summary: '배너 1개 삭제' });
    return { data };
  },
});
