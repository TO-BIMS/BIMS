import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import {
  adminApplicationDetailSchema,
  portfolioUrlResponseSchema,
} from '@/lib/schema/applications';
import { getPortfolioUrl, retryPortfolioDelete } from '@/lib/server/applications';
import { recordAudit } from '@/lib/server/audit';

// GET /api/applications/[id]/portfolio (05번 admin): APPLICATIONS 권한. 5분짜리 다운로드 주소, 처리 후 410
export const GET = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(portfolioUrlResponseSchema),
  handler: async ({ request, params }) => {
    await requireAdmin(request.headers, 'APPLICATIONS');
    return { data: await getPortfolioUrl(params.id) };
  },
});

// DELETE /api/applications/[id]/portfolio (05번 admin): APPLICATIONS 권한. 자동 삭제에 실패한 파일만 다시 지운다. 메일 없음
export const DELETE = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(adminApplicationDetailSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, 'APPLICATIONS');
    const { data, deleted } = await retryPortfolioDelete(params.id);
    if (deleted) {
      await recordAudit(admin, {
        action: 'APPLICATION',
        targetId: params.id,
        summary: `${data.cohortName} 신청 포트폴리오 삭제`,
      });
    }
    return { data };
  },
});
