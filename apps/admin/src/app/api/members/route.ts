import { createRouteHandler } from '@repo/api';
import { pageResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { memberListItemSchema, memberListQuerySchema } from '@/lib/schema/members';
import { listMembers } from '@/lib/server/members';

// GET /api/members (10번 admin): 전체 관리자. 탈퇴 제외
export const GET = createRouteHandler({
  query: memberListQuerySchema,
  response: pageResponse(memberListItemSchema),
  handler: async ({ request, query }) => {
    await requireAdmin(request.headers, 'MEMBERS');
    return listMembers(query);
  },
});
