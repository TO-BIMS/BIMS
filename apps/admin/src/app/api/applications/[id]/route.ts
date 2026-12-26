import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminApplicationDetailSchema } from '@/lib/schema/applications';
import { findApplication, toDetail } from '@/lib/server/applications';

// GET /api/applications/[id] (05번 admin): APPLICATIONS 권한. 상세를 열어도 상태는 바뀌지 않는다
export const GET = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(adminApplicationDetailSchema),
  handler: async ({ request, params }) => {
    await requireAdmin(request.headers, 'APPLICATIONS');
    return { data: await toDetail(await findApplication(params.id)) };
  },
});
