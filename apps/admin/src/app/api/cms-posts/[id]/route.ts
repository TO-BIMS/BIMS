import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { CMS_POST_TYPE_LABELS } from '@/lib/constants';
import { adminCmsPostDetailSchema, updateCmsPostRequestSchema } from '@/lib/schema/cms';
import { recordAudit } from '@/lib/server/audit';
import { deleteCmsPost, getAdminCmsPost, updateCmsPost } from '@/lib/server/cms';

// GET /api/cms-posts/[id] (09번 admin): admin+. 수정 폼용, 모든 상태
export const GET = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(adminCmsPostDetailSchema),
  handler: async ({ request, params }) => {
    await requireAdmin(request.headers, ['super_admin', 'admin']);
    return { data: await getAdminCmsPost(params.id) };
  },
});

// PATCH /api/cms-posts/[id] (09번 admin): admin+. 전체 교체(유형 포함), 상태는 그대로
export const PATCH = createRouteHandler({
  params: z.object({ id: idParam }),
  body: updateCmsPostRequestSchema,
  response: dataResponse(adminCmsPostDetailSchema),
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const data = await updateCmsPost(params.id, body);
    await recordAudit(admin, {
      action: 'CMS',
      targetId: params.id,
      summary: `${CMS_POST_TYPE_LABELS[data.type]} 1건 수정`,
    });
    return { data };
  },
});

// DELETE /api/cms-posts/[id] (09번 admin): admin+. 본문·썸네일 이미지도 R2에서 지운다
export const DELETE = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(okSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const type = await deleteCmsPost(params.id);
    await recordAudit(admin, {
      action: 'CMS',
      targetId: params.id,
      summary: `${CMS_POST_TYPE_LABELS[type]} 1건 삭제`,
    });
    return { data: { ok: true as const } };
  },
});
