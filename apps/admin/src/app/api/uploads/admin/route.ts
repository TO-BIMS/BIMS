import { createRouteHandler } from '@repo/api';
import { dataResponse, uploadRequestSchema, uploadResponseSchema } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { createUpload, validateUploadRequest } from '@/lib/storage';

// POST /api/uploads/admin (12번): 배너·강사 소개·뉴스·인터뷰 이미지 업로드 주소 발급. 권한 admin+.
export const POST = createRouteHandler({
  body: uploadRequestSchema,
  response: dataResponse(uploadResponseSchema),
  handler: async ({ request, body }) => {
    await requireAdmin(request.headers, ['super_admin', 'admin']);
    validateUploadRequest('admin', body);
    return { data: await createUpload(body) };
  },
});
