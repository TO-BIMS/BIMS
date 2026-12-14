import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { getMemberSession, requireActiveMember } from '@/lib/auth';
import { boardCommentSchema, commentRequestSchema } from '@/lib/schema/board';
import { createComment, listComments } from '@/lib/server/board';

const params = z.object({ id: idParam });

// GET /api/board/posts/[id]/comments (10번): 공개. 숨김·삭제 제외, 작성순
export const GET = createRouteHandler({
  params,
  response: dataResponse(z.array(boardCommentSchema)),
  handler: async ({ request, params }) => {
    const session = await getMemberSession(request.headers);
    return { data: await listComments(params.id, session?.user.id) };
  },
});

// POST /api/board/posts/[id]/comments (10번): 활성 회원
export const POST = createRouteHandler({
  params,
  body: commentRequestSchema,
  response: dataResponse(boardCommentSchema),
  status: 201,
  handler: async ({ request, params, body }) => {
    const session = await requireActiveMember(request.headers);
    return { data: await createComment(params.id, session.user.id, body.content) };
  },
});
