import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminApplicationDetailSchema } from '@/lib/schema/applications';
import { reviewApplication } from '@/lib/server/applications';
import { recordAudit } from '@/lib/server/audit';

// POST /api/applications/[id]/review (05번 admin): admin+. 검토 시작, 메일 없음
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(adminApplicationDetailSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const data = await reviewApplication(params.id, admin.session.user.id);
    await recordAudit(admin, {
      action: 'APPLICATION',
      targetId: params.id,
      summary: `${data.cohortName} 신청 검토 시작`,
    });
    return { data };
  },
});
