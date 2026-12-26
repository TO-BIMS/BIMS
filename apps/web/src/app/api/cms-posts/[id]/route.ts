import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { cmsPostDetailSchema } from '@/lib/schema/cms';
import { getCmsPostDetail } from '@/lib/server/cms';

// GET /api/cms-posts/[id] (09번): 공개. DRAFT·HIDDEN이면 404
export const GET = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(cmsPostDetailSchema),
  handler: async ({ params }) => ({ data: await getCmsPostDetail(params.id) }),
});
