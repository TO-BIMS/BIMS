import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { submissionFileUrlResponseSchema } from '@/lib/schema/cohort-detail';
import { getSubmissionFileUrl } from '@/lib/server/cohort-detail';

const params = z.object({ id: idParam, studentId: idParam });

// GET /api/assignments/[id]/submissions/[studentId]/file (19번): 전체 관리자. 5분짜리 주소
export const GET = createRouteHandler({
  params,
  response: dataResponse(submissionFileUrlResponseSchema),
  handler: async ({ request, params }) => {
    await requireAdmin(request.headers);
    return { data: await getSubmissionFileUrl(params.id, params.studentId) };
  },
});
