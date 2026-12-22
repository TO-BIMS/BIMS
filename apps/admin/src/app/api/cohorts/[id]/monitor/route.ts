import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { cohortMonitorDetailSchema } from '@/lib/schema/cohort-detail';
import { getCohortMonitor } from '@/lib/server/cohort-detail';

// GET /api/cohorts/[id]/monitor (19번): 전체 관리자. 신청 관리 권한이 없으면 recruitment는 null
export const GET = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(cohortMonitorDetailSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers);
    return { data: await getCohortMonitor(params.id, admin.role) };
  },
});
