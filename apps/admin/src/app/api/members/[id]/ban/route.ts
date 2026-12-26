import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { banRequestSchema } from '@/lib/schema/members';
import { recordAudit } from '@/lib/server/audit';
import { banMember } from '@/lib/server/members';

// POST /api/members/[id]/ban (10번 admin): 전체 관리자. isDemo 회원도 밴할 수 있다
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  body: banRequestSchema,
  response: dataResponse(okSchema),
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, 'MEMBERS');
    const data = await banMember(params.id, admin.session.user.id, body);
    await recordAudit(admin, {
      action: 'MEMBER',
      targetId: params.id,
      summary: '회원 1명 이용 제한',
    });
    return { data };
  },
});
