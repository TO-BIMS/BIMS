import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminBoardReportSchema } from '@/lib/schema/board';
import { recordAudit } from '@/lib/server/audit';
import { approveReport } from '@/lib/server/board';

// POST /api/board/reports/[id]/approve (10번 admin): 전체 관리자. 대상을 숨기고 같은 대상의 대기 신고도 승인
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(adminBoardReportSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, 'BOARD');
    const data = await approveReport(params.id, admin.session.user.id);
    const target = data.targetType === 'POST' ? '게시글' : '댓글';
    await recordAudit(admin, {
      action: 'BOARD',
      targetId: params.id,
      summary: `${target} 신고 1건 승인`,
    });
    return { data };
  },
});
