import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';
import { z } from 'zod';

import { courseCardSchema } from '@/lib/schema/courses';
import { listCourseCards } from '@/lib/server/courses';

// GET /api/courses (04번 web): 공개. 공개 과정만 order 순, 과정마다 대표 기수
export const GET = createRouteHandler({
  response: dataResponse(z.array(courseCardSchema)),
  handler: async () => ({ data: await listCourseCards() }),
});
