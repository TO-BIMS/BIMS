import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { sendInviteResponseSchema } from '@/lib/schema/invites';
import { resendInvite } from '@/lib/server/applications';
import { recordAudit } from '@/lib/server/audit';

// POST /api/applications/[id]/invite (05번 admin): APPLICATIONS 권한. 확정 대기만. 이전 코드 무효 + 새 코드 + 초대 메일
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(sendInviteResponseSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, 'APPLICATIONS');
    const { data, cohortName } = await resendInvite(params.id);
    await recordAudit(admin, {
      action: 'APPLICATION',
      targetId: params.id,
      summary: `${cohortName} 신청 초대 재발송`,
    });
    return { data };
  },
});
