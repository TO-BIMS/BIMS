import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminBoardReportSchema } from '@/lib/schema/board';
import { getAdminReport } from '@/lib/server/board';

// GET /api/board/reports/[id] (10번 admin): BOARD 권한. 신고 검토 페이지
export const GET = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(adminBoardReportSchema),
  handler: async ({ request, params }) => {
    await requireAdmin(request.headers, 'BOARD');
    return { data: await getAdminReport(params.id) };
  },
});
