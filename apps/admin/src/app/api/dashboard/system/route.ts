import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { systemBlockSchema } from '@/lib/schema/dashboard';
import { listAuditLogs } from '@/lib/server/audit';

// GET /api/dashboard/system (15번): super_admin만. 최신 5건
export const GET = createRouteHandler({
  response: dataResponse(systemBlockSchema),
  handler: async ({ request }) => {
    await requireAdmin(request.headers, ['super_admin']);
    const { data: logs } = await listAuditLogs({ page: 1, limit: 5 });
    return { data: { logs } };
  },
});
