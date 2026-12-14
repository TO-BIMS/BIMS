import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { banRequestSchema } from '@/lib/schema/members';
import { banMember } from '@/lib/server/members';

// POST /api/members/[id]/ban (10번 admin): 전체 관리자. isDemo 회원도 밴할 수 있다
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  body: banRequestSchema,
  response: dataResponse(okSchema),
  handler: async ({ request, params, body }) => {
    const { session } = await requireAdmin(request.headers);
    return { data: await banMember(params.id, session.user.id, body) };
  },
});
