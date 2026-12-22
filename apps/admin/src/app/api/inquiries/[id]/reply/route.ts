import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { replyInquiryRequestSchema, replyInquiryResponseSchema } from '@/lib/schema/inquiries';
import { recordAudit } from '@/lib/server/audit';
import { replyInquiry } from '@/lib/server/inquiries';

// POST /api/inquiries/[id]/reply (11번 admin): 전체 관리자. 답변은 한 번만, 메일이 나간 뒤에만 저장
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  body: replyInquiryRequestSchema,
  response: dataResponse(replyInquiryResponseSchema),
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, 'INQUIRIES');
    const data = await replyInquiry(params.id, body.body, admin.session.user.id);
    await recordAudit(admin, {
      action: 'INQUIRY',
      targetId: params.id,
      summary: '문의 1건 답변 발송',
    });
    return { data };
  },
});
