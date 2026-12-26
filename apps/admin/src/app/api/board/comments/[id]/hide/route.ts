import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { recordAudit } from '@/lib/server/audit';
import { setCommentHidden } from '@/lib/server/board';

// POST /api/board/comments/[id]/hide (10번 admin): 댓글 숨김
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(okSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, 'BOARD');
    const data = await setCommentHidden(params.id, admin.session.user.id, true);
    await recordAudit(admin, {
      action: 'BOARD',
      targetId: params.id,
      summary: '댓글 1건 숨김',
    });
    return { data };
  },
});
