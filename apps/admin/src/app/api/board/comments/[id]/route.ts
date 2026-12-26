import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { recordAudit } from '@/lib/server/audit';
import { deleteAdminComment } from '@/lib/server/board';

// DELETE /api/board/comments/[id] (10번 admin): soft 삭제
export const DELETE = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(okSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, 'BOARD');
    const data = await deleteAdminComment(params.id);
    await recordAudit(admin, {
      action: 'BOARD',
      targetId: params.id,
      summary: '댓글 1건 삭제',
    });
    return { data };
  },
});
