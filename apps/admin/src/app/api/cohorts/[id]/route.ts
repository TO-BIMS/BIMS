import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminCohortDetailSchema, updateCohortRequestSchema } from '@/lib/schema/cohorts';
import { recordAudit } from '@/lib/server/audit';
import { findCohort, toCohortDetail, updateCohort } from '@/lib/server/cohorts';

const params = z.object({ id: idParam });

// GET /api/cohorts/[id] (04번 admin): 전체 관리자. 수정 폼·기수 상세 기본 정보
export const GET = createRouteHandler({
  params,
  response: dataResponse(adminCohortDetailSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers);
    return { data: await toCohortDetail(await findCohort(params.id), admin.role) };
  },
});

// PATCH /api/cohorts/[id] (04번 admin): admin+. 전체 교체, 잠긴 뒤 옵션 변경은 409 OPTIONS_LOCKED
export const PATCH = createRouteHandler({
  params,
  body: updateCohortRequestSchema,
  response: dataResponse(adminCohortDetailSchema),
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const cohort = await updateCohort(params.id, body);
    await recordAudit(admin, {
      action: 'COHORT',
      targetId: params.id,
      summary: `${cohort.name} 기수 수정`,
    });
    return { data: await toCohortDetail(cohort, admin.role) };
  },
});
