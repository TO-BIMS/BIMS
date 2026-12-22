import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { portfolioUrlResponseSchema } from '@/lib/schema/applications';
import { getPortfolioUrl } from '@/lib/server/applications';

// GET /api/applications/[id]/portfolio (05번 admin): APPLICATIONS 권한. 5분짜리 다운로드 주소, 처리 후 410
export const GET = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(portfolioUrlResponseSchema),
  handler: async ({ request, params }) => {
    await requireAdmin(request.headers, 'APPLICATIONS');
    return { data: await getPortfolioUrl(params.id) };
  },
});
