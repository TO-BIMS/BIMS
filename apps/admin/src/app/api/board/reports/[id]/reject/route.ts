import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminBoardReportSchema } from '@/lib/schema/board';
import { recordAudit } from '@/lib/server/audit';
import { rejectReport } from '@/lib/server/board';

// POST /api/board/reports/[id]/reject (10번 admin): 전체 관리자. 그 신고만 반려
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(adminBoardReportSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, 'BOARD');
    const data = await rejectReport(params.id, admin.session.user.id);
    const target = data.targetType === 'POST' ? '게시글' : '댓글';
    await recordAudit(admin, {
      action: 'BOARD',
      targetId: params.id,
      summary: `${target} 신고 1건 반려`,
    });
    return { data };
  },
});
