import { createRouteHandler } from '@repo/api';
import { pageResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { adminCommentListItemSchema, adminCommentListQuerySchema } from '@/lib/schema/board';
import { listAdminComments } from '@/lib/server/board';

// GET /api/board/comments (10번 admin "댓글" 탭): 전체 관리자. 숨김 포함, 삭제 제외, 최신순
export const GET = createRouteHandler({
  query: adminCommentListQuerySchema,
  response: pageResponse(adminCommentListItemSchema),
  handler: async ({ request, query }) => {
    await requireAdmin(request.headers, 'BOARD');
    return listAdminComments(query);
  },
});
