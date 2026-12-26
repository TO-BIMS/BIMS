import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';

import { requireMember } from '@/lib/auth';
import { qrMeSchema } from '@/lib/schema/attendance';
import { getQrMe } from '@/lib/server/attendance';

// GET /api/qr/me (08번): 회원. 연동된 기수마다 QR·오늘 수업·내 출결
export const GET = createRouteHandler({
  response: dataResponse(qrMeSchema),
  handler: async ({ request }) => {
    const session = await requireMember(request.headers);
    // SPEC: 08 QR_BASE_URL이 없는 환경(Preview)은 요청 주소(qr 앱 자신)로 만든다 (2026-12-17)
    const qrBaseUrl = process.env.QR_BASE_URL || new URL(request.url).origin;
    return { data: await getQrMe(session.user.id, qrBaseUrl) };
  },
});
