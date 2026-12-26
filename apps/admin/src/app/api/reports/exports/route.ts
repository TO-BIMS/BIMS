import { createRouteHandler } from '@repo/api';
import { pageResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { reportExportListQuerySchema, reportExportSchema } from '@/lib/schema/reports';
import { listReportExports } from '@/lib/server/reports';

// GET /api/reports/exports (14번): REPORTS 권한. 최신순
export const GET = createRouteHandler({
  query: reportExportListQuerySchema,
  response: pageResponse(reportExportSchema),
  handler: async ({ request, query }) => {
    await requireAdmin(request.headers, 'REPORTS');
    return listReportExports(query);
  },
});
