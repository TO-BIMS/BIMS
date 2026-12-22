import { createRouteHandler } from '@repo/api';
import { pageResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { adminPostListItemSchema, adminPostListQuerySchema } from '@/lib/schema/board';
import { listAdminPosts } from '@/lib/server/board';

// GET /api/board/posts (10번 admin): 전체 관리자. 숨김 포함, 삭제 제외
export const GET = createRouteHandler({
  query: adminPostListQuerySchema,
  response: pageResponse(adminPostListItemSchema),
  handler: async ({ request, query }) => {
    await requireAdmin(request.headers, 'BOARD');
    return listAdminPosts(query);
  },
});
