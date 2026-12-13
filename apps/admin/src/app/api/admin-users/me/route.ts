import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { adminMeSchema } from '@/lib/schema/admin-users';

// GET /api/admin-users/me (02번): 로그인한 관리자 본인. 메뉴 노출은 role로 정한다.
export const GET = createRouteHandler({
  response: dataResponse(adminMeSchema),
  handler: async ({ request }) => {
    const { session, role } = await requireAdmin(request.headers);
    const { id, email, name, isDemo } = session.user;
    return { data: { id, email, name, role, isDemo: isDemo ?? false } };
  },
});
