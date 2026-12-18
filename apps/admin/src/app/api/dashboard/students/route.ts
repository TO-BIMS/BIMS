import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { studentsBlockSchema } from '@/lib/schema/dashboard';
import { getStudentsBlock } from '@/lib/server/dashboard';

// GET /api/dashboard/students (15번): admin 이상
export const GET = createRouteHandler({
  response: dataResponse(studentsBlockSchema),
  handler: async ({ request }) => {
    await requireAdmin(request.headers, ['super_admin', 'admin']);
    return { data: await getStudentsBlock() };
  },
});
