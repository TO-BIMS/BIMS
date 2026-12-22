import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { pendingBlockSchema } from '@/lib/schema/dashboard';
import { getPendingBlock } from '@/lib/server/dashboard';

// GET /api/dashboard/pending (15번): 전체 관리자. 신청 관리 권한이 없으면 신청 관련 값은 null
export const GET = createRouteHandler({
  response: dataResponse(pendingBlockSchema),
  handler: async ({ request }) => {
    const admin = await requireAdmin(request.headers);
    return { data: await getPendingBlock(admin.role) };
  },
});
