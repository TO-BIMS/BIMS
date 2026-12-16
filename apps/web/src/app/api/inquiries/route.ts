import { createRouteHandler, respondData } from '@repo/api';
import { dataResponse, okSchema } from '@repo/db/schemas';

import { publicFormGuard } from '@/lib/public-form';
import { createInquiryRequestSchema } from '@/lib/schema/inquiries';
import { createInquiry } from '@/lib/server/inquiries';

// POST /api/inquiries (11번 web): 공개. 횟수 제한 → honeypot → 검증 순서(00번 "공개 POST 보호")
export const POST = createRouteHandler({
  before: publicFormGuard('INQUIRY', () => respondData({ ok: true }, 201)),
  body: createInquiryRequestSchema,
  response: dataResponse(okSchema),
  status: 201,
  handler: async ({ body }) => {
    await createInquiry(body);
    return { data: { ok: true as const } };
  },
});
