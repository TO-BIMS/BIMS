import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { setCommentHidden } from '@/lib/server/board';

// POST /api/board/comments/[id]/hide (10번 admin): 댓글 숨김
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(okSchema),
  handler: async ({ request, params }) => {
    const { session } = await requireAdmin(request.headers);
    return { data: await setCommentHidden(params.id, session.user.id, true) };
  },
});
