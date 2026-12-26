import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { assignmentSubmissionRowSchema } from '@/lib/schema/cohort-detail';
import { listSubmissions } from '@/lib/server/cohort-detail';

const params = z.object({ id: idParam });

// GET /api/assignments/[id]/submissions (19번): 전체 관리자. DROPPED 제외 전원, 이름순
export const GET = createRouteHandler({
  params,
  response: dataResponse(z.array(assignmentSubmissionRowSchema)),
  handler: async ({ request, params }) => {
    await requireAdmin(request.headers);
    return { data: await listSubmissions(params.id) };
  },
});
