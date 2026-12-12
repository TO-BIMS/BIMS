import { createRouteHandler } from '@repo/api';
import { dataResponse, uploadRequestSchema, uploadResponseSchema } from '@repo/db/schemas';

import { requireActiveMember } from '@/lib/auth';
import { createUpload, validateUploadRequest } from '@/lib/storage';

// POST /api/uploads/member (12번): 활성 회원의 게시판·프로필 이미지 업로드 주소 발급.
export const POST = createRouteHandler({
  body: uploadRequestSchema,
  response: dataResponse(uploadResponseSchema),
  handler: async ({ request, body }) => {
    await requireActiveMember(request.headers);
    validateUploadRequest('member', body);
    return { data: await createUpload(body) };
  },
});
