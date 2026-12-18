import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { todayBlockSchema } from '@/lib/schema/dashboard';
import { getTodayBlock } from '@/lib/server/dashboard';

// GET /api/dashboard/today (15번): 전체 관리자
export const GET = createRouteHandler({
  response: dataResponse(todayBlockSchema),
  handler: async ({ request }) => {
    await requireAdmin(request.headers);
    return { data: await getTodayBlock() };
  },
});
