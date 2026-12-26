import { createRouteHandler } from '@repo/api';
import { pageResponse } from '@repo/db/schemas';

import { cmsPostCardSchema, cmsPostListQuerySchema } from '@/lib/schema/cms';
import { listCmsPosts } from '@/lib/server/cms';

// GET /api/cms-posts (09번): 공개. 게시 중인 글만, publishedAt 내림차순. q는 제목 검색
export const GET = createRouteHandler({
  query: cmsPostListQuerySchema,
  response: pageResponse(cmsPostCardSchema),
  handler: async ({ query }) => listCmsPosts(query),
});
