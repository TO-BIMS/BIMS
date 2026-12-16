import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { applyFormSchema } from '@/lib/schema/applications';
import { getApplyForm } from '@/lib/server/applications';

// GET /api/apply/[cohortId] (05번 web): 공개. 없는 기수·비공개 과정은 404
export const GET = createRouteHandler({
  params: z.object({ 'cohort-id': idParam }),
  response: dataResponse(applyFormSchema),
  handler: async ({ params }) => ({ data: await getApplyForm(params['cohort-id']) }),
});
