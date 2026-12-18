import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { weekBlockSchema } from '@/lib/schema/dashboard';
import { getWeekBlock } from '@/lib/server/cohort-detail';

// GET /api/dashboard/week (15번): 전체 관리자
export const GET = createRouteHandler({
  response: dataResponse(weekBlockSchema),
  handler: async ({ request }) => {
    await requireAdmin(request.headers);
    return { data: await getWeekBlock(new Date()) };
  },
});
