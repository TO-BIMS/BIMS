import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { rejectApplicationResponseSchema } from '@/lib/schema/applications';
import { rejectApplication } from '@/lib/server/applications';
import { recordAudit } from '@/lib/server/audit';

// POST /api/applications/[id]/reject (05번 admin): admin+. 불합격 확정, 포트폴리오 삭제, 불합격 메일
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(rejectApplicationResponseSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const { cohortName, ...data } = await rejectApplication(params.id, admin.session.user.id);
    await recordAudit(admin, {
      action: 'APPLICATION',
      targetId: params.id,
      summary: `${cohortName} 신청 불합격 처리`,
    });
    return { data };
  },
});
