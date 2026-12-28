import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';
import { z } from 'zod';

import { getMemberSession } from '@/lib/auth';
import { inviteInfoSchema } from '@/lib/schema/invites';
import { getInviteInfo } from '@/lib/server/invites';

// GET /api/invites/[code] (06번): 공개. 코드를 소모하지 않고, 로그인했으면 linkedToMe·needsEmailCode 계산
export const GET = createRouteHandler({
  params: z.object({ code: z.string().min(1) }),
  response: dataResponse(inviteInfoSchema),
  handler: async ({ request, params }) => {
    const session = await getMemberSession(request.headers);
    return { data: await getInviteInfo(params.code, session?.user) };
  },
});
