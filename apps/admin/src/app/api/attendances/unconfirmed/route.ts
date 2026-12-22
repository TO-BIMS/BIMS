import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { unconfirmedItemSchema, unconfirmedQuerySchema } from '@/lib/schema/attendance';
import { listUnconfirmed } from '@/lib/server/attendance';

// GET /api/attendances/unconfirmed (08번): 전체 관리자. 날짜 내림차순
export const GET = createRouteHandler({
  query: unconfirmedQuerySchema,
  response: dataResponse(z.array(unconfirmedItemSchema)),
  handler: async ({ request, query }) => {
    await requireAdmin(request.headers, 'ATTENDANCE');
    return { data: await listUnconfirmed(query.cohortId) };
  },
});
