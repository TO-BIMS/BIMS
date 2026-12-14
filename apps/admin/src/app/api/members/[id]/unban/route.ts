import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { unbanMember } from '@/lib/server/members';

// POST /api/members/[id]/unban (10번 admin): 전체 관리자
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(okSchema),
  handler: async ({ request, params }) => {
    await requireAdmin(request.headers);
    return { data: await unbanMember(params.id) };
  },
});
