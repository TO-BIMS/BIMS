import { createRouteHandler } from '@repo/api';
import { pageResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { adminInquiryListItemSchema, inquiryListQuerySchema } from '@/lib/schema/inquiries';
import { listInquiries } from '@/lib/server/inquiries';

// GET /api/inquiries (11번 admin): 전체 관리자. 접수일 내림차순, 유형·과정·상태·검색어 필터
export const GET = createRouteHandler({
  query: inquiryListQuerySchema,
  response: pageResponse(adminInquiryListItemSchema),
  handler: async ({ request, query }) => {
    await requireAdmin(request.headers, 'INQUIRIES');
    return listInquiries(query);
  },
});
