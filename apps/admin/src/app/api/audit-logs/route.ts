import { createRouteHandler } from '@repo/api';
import { pageResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { auditLogListQuerySchema, auditLogSchema } from '@/lib/schema/audit-logs';
import { listAuditLogs } from '@/lib/server/audit';

// GET /api/audit-logs (20번): super_admin만. 최신순
export const GET = createRouteHandler({
  query: auditLogListQuerySchema,
  response: pageResponse(auditLogSchema),
  handler: async ({ request, query }) => {
    await requireAdmin(request.headers, ['super_admin']);
    return listAuditLogs(query);
  },
});
