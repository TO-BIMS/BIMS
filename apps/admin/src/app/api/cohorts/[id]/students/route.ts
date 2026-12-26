import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { cohortStudentSchema } from '@/lib/schema/cohort-detail';
import { listCohortStudents } from '@/lib/server/cohort-detail';

// GET /api/cohorts/[id]/students (19번): 전체 관리자. 이메일·전화번호 없음
export const GET = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(z.array(cohortStudentSchema)),
  handler: async ({ request, params }) => {
    await requireAdmin(request.headers);
    return { data: await listCohortStudents(params.id) };
  },
});
