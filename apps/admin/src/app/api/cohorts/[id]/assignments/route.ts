import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { assignmentRequestSchema, assignmentSchema } from '@/lib/schema/cohort-detail';
import { recordAudit } from '@/lib/server/audit';
import { createAssignment, listAssignments } from '@/lib/server/cohort-detail';

const params = z.object({ id: idParam });

// GET /api/cohorts/[id]/assignments (19번): 전체 관리자. 차수 순
export const GET = createRouteHandler({
  params,
  response: dataResponse(z.array(assignmentSchema)),
  handler: async ({ request, params }) => {
    await requireAdmin(request.headers);
    return { data: await listAssignments(params.id) };
  },
});

// POST /api/cohorts/[id]/assignments (19번): admin+. 차수는 서버가 매긴다
export const POST = createRouteHandler({
  params,
  body: assignmentRequestSchema,
  response: dataResponse(assignmentSchema),
  status: 201,
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const { data, label } = await createAssignment(params.id, body);
    await recordAudit(admin, {
      action: 'ASSIGNMENT',
      targetId: data.id,
      summary: `${label} 생성`,
    });
    return { data };
  },
});
