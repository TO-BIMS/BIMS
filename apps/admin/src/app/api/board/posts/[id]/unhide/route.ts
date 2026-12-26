import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { recordAudit } from '@/lib/server/audit';
import { setPostHidden } from '@/lib/server/board';

// POST /api/board/posts/[id]/unhide (10번 admin): 글 숨김 해제
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(okSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, 'BOARD');
    const data = await setPostHidden(params.id, admin.session.user.id, false);
    await recordAudit(admin, {
      action: 'BOARD',
      targetId: params.id,
      summary: '게시글 1건 숨김 해제',
    });
    return { data };
  },
});
