import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';
import { z } from 'zod';

import { requireActiveMember } from '@/lib/auth';
import { linkInviteRequestSchema, linkInviteResponseSchema } from '@/lib/schema/invites';
import { linkInvite } from '@/lib/server/invites';

// POST /api/invites/[code]/link (06번): 활성 회원. 입력 검증(400)이 코드 상태보다 먼저다
export const POST = createRouteHandler({
  params: z.object({ code: z.string().min(1) }),
  body: linkInviteRequestSchema,
  response: dataResponse(linkInviteResponseSchema),
  handler: async ({ request, params, body }) => {
    const session = await requireActiveMember(request.headers);
    return { data: await linkInvite(params.code, session.user.id, body) };
  },
});
