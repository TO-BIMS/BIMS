import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import {
  cancelAcceptanceRequestSchema,
  cancelAcceptanceResponseSchema,
} from '@/lib/schema/applications';
import { cancelAcceptance } from '@/lib/server/applications';
import { recordAudit } from '@/lib/server/audit';

// POST /api/applications/[id]/cancel (05번 admin): APPLICATIONS 권한. 확정 대기만. 초대 코드 무효, 합격 취소 메일
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  body: cancelAcceptanceRequestSchema,
  response: dataResponse(cancelAcceptanceResponseSchema),
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, 'APPLICATIONS');
    const { cohortName, ...data } = await cancelAcceptance(params.id, body, admin.session.user.id);
    await recordAudit(admin, {
      action: 'APPLICATION',
      targetId: params.id,
      summary: `${cohortName} 신청 합격 취소`,
    });
    return { data };
  },
});
