import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminUserOptionSchema } from '@/lib/schema/admin-users';
import { listAdminUserOptions } from '@/lib/server/admin-users';

// GET /api/admin-users/options (04번): COHORTS_EDIT 또는 SCHEDULES_EDIT 권한. 이메일 없이 이름·역할만
export const GET = createRouteHandler({
  response: dataResponse(z.array(adminUserOptionSchema)),
  handler: async ({ request }) => {
    await requireAdmin(request.headers, ['COHORTS_EDIT', 'SCHEDULES_EDIT']);
    return { data: await listAdminUserOptions() };
  },
});
