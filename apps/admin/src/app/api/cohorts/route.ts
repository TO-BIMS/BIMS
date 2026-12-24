import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import {
  adminCohortDetailSchema,
  adminCohortListItemSchema,
  cohortListQuerySchema,
  cohortRequestSchema,
} from '@/lib/schema/cohorts';
import { recordAudit } from '@/lib/server/audit';
import { createCohort, listAdminCohorts, toCohortDetail } from '@/lib/server/cohorts';

// GET /api/cohorts (04번 admin): 전체 관리자. 개강일 내림차순, 신청 관리 권한이 없으면 신청 수는 null
export const GET = createRouteHandler({
  query: cohortListQuerySchema,
  response: dataResponse(z.array(adminCohortListItemSchema)),
  handler: async ({ request, query }) => {
    const admin = await requireAdmin(request.headers);
    return { data: await listAdminCohorts(query.courseId, admin.role) };
  },
});

// POST /api/cohorts (04번 admin): COHORTS_EDIT 권한, 종료 상태로 만들기는 super_admin만. 출결 QR과 자동 수업 일정도 함께 만든다
export const POST = createRouteHandler({
  body: cohortRequestSchema,
  response: dataResponse(adminCohortDetailSchema),
  status: 201,
  handler: async ({ request, body }) => {
    const admin = await requireAdmin(request.headers, 'COHORTS_EDIT');
    const cohort = await createCohort(body, admin.role);
    await recordAudit(admin, {
      action: 'COHORT',
      targetId: String(cohort._id),
      summary: `${cohort.name} 기수 생성`,
    });
    return { data: await toCohortDetail(cohort, admin.role) };
  },
});
