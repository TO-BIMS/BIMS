import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { cohortsBlockSchema } from '@/lib/schema/dashboard';
import { getCohortsBlock } from '@/lib/server/dashboard';

// GET /api/dashboard/cohorts (15번): 전체 관리자. 신청 관리 권한이 없으면 진행 중 기수만
export const GET = createRouteHandler({
  response: dataResponse(cohortsBlockSchema),
  handler: async ({ request }) => {
    const admin = await requireAdmin(request.headers);
    return { data: await getCohortsBlock(admin.role) };
  },
});
