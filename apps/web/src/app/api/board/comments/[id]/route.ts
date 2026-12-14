import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { requireActiveMember } from '@/lib/auth';
import { boardCommentSchema, commentRequestSchema } from '@/lib/schema/board';
import { deleteComment, updateComment } from '@/lib/server/board';

const params = z.object({ id: idParam });

// PATCH /api/board/comments/[id] (10번): 작성자(활성)
export const PATCH = createRouteHandler({
  params,
  body: commentRequestSchema,
  response: dataResponse(boardCommentSchema),
  handler: async ({ request, params, body }) => {
    const session = await requireActiveMember(request.headers);
    return { data: await updateComment(params.id, session.user.id, body.content) };
  },
});

// DELETE /api/board/comments/[id] (10번): 작성자(활성). soft 삭제
export const DELETE = createRouteHandler({
  params,
  response: dataResponse(okSchema),
  handler: async ({ request, params }) => {
    const session = await requireActiveMember(request.headers);
    return { data: await deleteComment(params.id, session.user.id) };
  },
});
