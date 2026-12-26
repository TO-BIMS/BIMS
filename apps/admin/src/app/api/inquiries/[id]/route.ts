import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminInquiryDetailSchema, updateInquiryStatusRequestSchema } from '@/lib/schema/inquiries';
import { recordAudit } from '@/lib/server/audit';
import { findInquiry, toDetail, updateInquiryStatus } from '@/lib/server/inquiries';

const params = z.object({ id: idParam });

// GET /api/inquiries/[id] (11번 admin): 전체 관리자
export const GET = createRouteHandler({
  params,
  response: dataResponse(adminInquiryDetailSchema),
  handler: async ({ request, params }) => {
    await requireAdmin(request.headers, 'INQUIRIES');
    return { data: await toDetail(await findInquiry(params.id)) };
  },
});

// PATCH /api/inquiries/[id] (11번 admin): 전체 관리자. 같은 상태면 409 SAME_STATUS
export const PATCH = createRouteHandler({
  params,
  body: updateInquiryStatusRequestSchema,
  response: dataResponse(adminInquiryDetailSchema),
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, 'INQUIRIES');
    const data = await updateInquiryStatus(params.id, body.status, admin.session.user.id);
    await recordAudit(admin, {
      action: 'INQUIRY',
      targetId: params.id,
      summary: '문의 1건 상태 변경',
    });
    return { data };
  },
});
