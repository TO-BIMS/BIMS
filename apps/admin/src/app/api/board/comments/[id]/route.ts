import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { deleteAdminComment } from '@/lib/server/board';

// DELETE /api/board/comments/[id] (10번 admin): soft 삭제
export const DELETE = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(okSchema),
  handler: async ({ request, params }) => {
    await requireAdmin(request.headers);
    return { data: await deleteAdminComment(params.id) };
  },
});
