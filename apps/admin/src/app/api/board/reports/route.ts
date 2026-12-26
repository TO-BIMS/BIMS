import { createRouteHandler } from '@repo/api';
import { pageResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { adminBoardReportListQuerySchema, adminBoardReportSchema } from '@/lib/schema/board';
import { listAdminReports } from '@/lib/server/board';

// GET /api/board/reports (10번 admin "신고"): 전체 관리자. 신고 시각 최신순
export const GET = createRouteHandler({
  query: adminBoardReportListQuerySchema,
  response: pageResponse(adminBoardReportSchema),
  handler: async ({ request, query }) => {
    await requireAdmin(request.headers, 'BOARD');
    return listAdminReports(query);
  },
});
