import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { acceptApplicationResponseSchema } from '@/lib/schema/applications';
import { acceptApplication } from '@/lib/server/applications';
import { recordAudit } from '@/lib/server/audit';

// POST /api/applications/[id]/accept (05번 admin): APPLICATIONS 권한. 확정 대기로 바꾸고 초대 코드 생성, 합격 메일
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(acceptApplicationResponseSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, 'APPLICATIONS');
    const { cohortName, ...data } = await acceptApplication(params.id, admin.session.user.id);
    await recordAudit(admin, {
      action: 'APPLICATION',
      targetId: params.id,
      summary: `${cohortName} 신청 합격 처리`,
    });
    return { data };
  },
});
