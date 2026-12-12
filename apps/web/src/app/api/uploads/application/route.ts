import { createRouteHandler } from '@repo/api';
import { dataResponse, uploadRequestSchema, uploadResponseSchema } from '@repo/db/schemas';

import { checkPublicFormRateLimit } from '@/lib/public-form';
import { createUpload, validateUploadRequest } from '@/lib/storage';

// POST /api/uploads/application (12번): 비로그인 신청용 포트폴리오 업로드 주소 발급.
// 공개 POST 보호(00번): 폼별 횟수 제한 APPLICATION_UPLOAD. 요청에 honeypot 필드가 없어 횟수 제한만 건다.
export const POST = createRouteHandler({
  before: async ({ request }) => {
    await checkPublicFormRateLimit(request.headers, 'APPLICATION_UPLOAD');
  },
  body: uploadRequestSchema,
  response: dataResponse(uploadResponseSchema),
  handler: async ({ body }) => {
    validateUploadRequest('application', body);
    return { data: await createUpload(body) };
  },
});
