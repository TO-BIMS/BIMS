import { createRouteHandler, respondData } from '@repo/api';
import { dataResponse, okSchema } from '@repo/db/schemas';

import { publicFormGuard } from '@/lib/public-form';
import { createApplicationRequestSchema } from '@/lib/schema/applications';
import { createApplication } from '@/lib/server/applications';

// POST /api/applications (05번 web): 공개. 횟수 제한 → honeypot → 검증 순서(00번 "공개 POST 보호")
export const POST = createRouteHandler({
  before: publicFormGuard('APPLICATION', () => respondData({ ok: true }, 201)),
  body: createApplicationRequestSchema,
  response: dataResponse(okSchema),
  status: 201,
  handler: async ({ body }) => {
    await createApplication(body);
    return { data: { ok: true as const } };
  },
});
