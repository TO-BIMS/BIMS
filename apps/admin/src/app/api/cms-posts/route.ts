import { createRouteHandler } from '@repo/api';
import { dataResponse, pageResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { CMS_POST_TYPE_LABELS } from '@/lib/constants';
import {
  adminCmsPostDetailSchema,
  adminCmsPostListItemSchema,
  adminCmsPostListQuerySchema,
  createCmsPostRequestSchema,
} from '@/lib/schema/cms';
import { recordAudit } from '@/lib/server/audit';
import { createCmsPost, listAdminCmsPosts } from '@/lib/server/cms';

// GET /api/cms-posts (09번 admin): admin+. 모든 상태, 수정일 내림차순
export const GET = createRouteHandler({
  query: adminCmsPostListQuerySchema,
  response: pageResponse(adminCmsPostListItemSchema),
  handler: async ({ request, query }) => {
    await requireAdmin(request.headers, ['super_admin', 'admin']);
    return listAdminCmsPosts(query);
  },
});

// POST /api/cms-posts (09번 admin): admin+. action에 따라 임시저장 또는 게시
export const POST = createRouteHandler({
  body: createCmsPostRequestSchema,
  response: dataResponse(adminCmsPostDetailSchema),
  status: 201,
  handler: async ({ request, body }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const data = await createCmsPost(admin.session.user.id, body);
    const actionLabel = body.action === 'PUBLISH' ? '게시' : '임시저장';
    await recordAudit(admin, {
      action: 'CMS',
      targetId: data.id,
      summary: `${CMS_POST_TYPE_LABELS[data.type]} 1건 ${actionLabel}`,
    });
    return { data };
  },
});
