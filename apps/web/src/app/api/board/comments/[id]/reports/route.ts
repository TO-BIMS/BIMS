import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { requireActiveMember } from '@/lib/auth';
import { boardReportRequestSchema } from '@/lib/schema/board';
import { reportComment } from '@/lib/server/board';

// POST /api/board/comments/[id]/reports (10번 "신고"): 활성 회원. 남의 댓글만 한 번
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  body: boardReportRequestSchema,
  response: dataResponse(okSchema),
  status: 201,
  handler: async ({ request, params, body }) => {
    const session = await requireActiveMember(request.headers);
    return { data: await reportComment(params.id, session.user.id, body.reason) };
  },
});
