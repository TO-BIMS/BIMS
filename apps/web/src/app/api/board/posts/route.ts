import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';

import { requireActiveMember } from '@/lib/auth';
import {
  createPostRequestSchema,
  postIdResponseSchema,
  postListQuerySchema,
  postPageSchema,
} from '@/lib/schema/board';
import { createPost, listPosts } from '@/lib/server/board';

// GET /api/board/posts (10번): 공개. 숨김·삭제 제외, 페이지당 10개, 최신순. q는 제목·작성자 닉네임 검색
export const GET = createRouteHandler({
  query: postListQuerySchema,
  response: postPageSchema,
  handler: async ({ query }) => listPosts(query.page, query.q),
});

// POST /api/board/posts (10번): 활성 회원
export const POST = createRouteHandler({
  body: createPostRequestSchema,
  response: dataResponse(postIdResponseSchema),
  status: 201,
  handler: async ({ request, body }) => {
    const session = await requireActiveMember(request.headers);
    return { data: await createPost(session.user.id, body) };
  },
});
