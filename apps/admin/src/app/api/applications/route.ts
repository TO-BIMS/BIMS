import { createRouteHandler } from '@repo/api';
import { pageResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import {
  adminApplicationListItemSchema,
  applicationListQuerySchema,
} from '@/lib/schema/applications';
import { listApplications } from '@/lib/server/applications';

// GET /api/applications (05번 admin): admin+. 신청일 내림차순, 기수·상태·이름·이메일 필터
export const GET = createRouteHandler({
  query: applicationListQuerySchema,
  response: pageResponse(adminApplicationListItemSchema),
  handler: async ({ request, query }) => {
    await requireAdmin(request.headers, ['super_admin', 'admin']);
    return listApplications(query);
  },
});
