import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { recordAudit } from '@/lib/server/audit';
import { unbanMember } from '@/lib/server/members';

// POST /api/members/[id]/unban (10번 admin): 전체 관리자
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(okSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, 'MEMBERS');
    const data = await unbanMember(params.id);
    await recordAudit(admin, {
      action: 'MEMBER',
      targetId: params.id,
      summary: '회원 1명 이용 제한 해제',
    });
    return { data };
  },
});
