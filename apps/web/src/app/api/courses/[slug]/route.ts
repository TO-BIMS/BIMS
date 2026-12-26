import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';
import { z } from 'zod';

import { courseDetailSchema } from '@/lib/schema/courses';
import { getCourseDetail } from '@/lib/server/courses';

// GET /api/courses/[slug] (04번 web): 공개. 없거나 비공개인 과정은 404
export const GET = createRouteHandler({
  params: z.object({ slug: z.string() }),
  response: dataResponse(courseDetailSchema),
  handler: async ({ params }) => ({ data: await getCourseDetail(params.slug) }),
});
