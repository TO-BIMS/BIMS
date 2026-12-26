import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { getMemberSession, requireActiveMember } from '@/lib/auth';
import {
  postDetailSchema,
  postIdResponseSchema,
  updatePostRequestSchema,
} from '@/lib/schema/board';
import { deletePost, getPostDetail, updatePost } from '@/lib/server/board';

const params = z.object({ id: idParam });

// GET /api/board/posts/[id] (10번): 공개. 로그인했으면 isMine 계산
export const GET = createRouteHandler({
  params,
  response: dataResponse(postDetailSchema),
  handler: async ({ request, params }) => {
    const session = await getMemberSession(request.headers);
    return { data: await getPostDetail(params.id, session?.user.id) };
  },
});

// PATCH /api/board/posts/[id] (10번): 작성자(활성). 빠진 이미지는 R2에서 삭제
export const PATCH = createRouteHandler({
  params,
  body: updatePostRequestSchema,
  response: dataResponse(postIdResponseSchema),
  handler: async ({ request, params, body }) => {
    const session = await requireActiveMember(request.headers);
    return { data: await updatePost(params.id, session.user.id, body) };
  },
});

// DELETE /api/board/posts/[id] (10번): 작성자(활성). soft 삭제 + 이미지 삭제
export const DELETE = createRouteHandler({
  params,
  response: dataResponse(okSchema),
  handler: async ({ request, params }) => {
    const session = await requireActiveMember(request.headers);
    return { data: await deletePost(params.id, session.user.id) };
  },
});
