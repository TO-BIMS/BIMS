import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { CMS_POST_TYPE_LABELS } from '@/lib/constants';
import { adminCmsPostDetailSchema } from '@/lib/schema/cms';
import { recordAudit } from '@/lib/server/audit';
import { hideCmsPost } from '@/lib/server/cms';

// POST /api/cms-posts/[id]/hide (09번 admin): admin+. 게시 → 비공개
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(adminCmsPostDetailSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const data = await hideCmsPost(params.id);
    await recordAudit(admin, {
      action: 'CMS',
      targetId: params.id,
      summary: `${CMS_POST_TYPE_LABELS[data.type]} 1건 비공개`,
    });
    return { data };
  },
});
