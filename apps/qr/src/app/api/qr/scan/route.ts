import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';

import { requireMember } from '@/lib/auth';
import { scanRequestSchema, scanResponseSchema } from '@/lib/schema/attendance';
import { scanQr } from '@/lib/server/attendance';

// POST /api/qr/scan (08번): 회원. 요청에 시각 값이 있으면 strict 스키마가 400
export const POST = createRouteHandler({
  body: scanRequestSchema,
  response: dataResponse(scanResponseSchema),
  handler: async ({ request, body }) => {
    const session = await requireMember(request.headers);
    return { data: await scanQr(session.user.id, body.payload) };
  },
});
