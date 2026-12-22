import { createRouteHandler } from '@repo/api';
import type { AdminPermission } from '@repo/db/constants';
import {
  dataResponse,
  uploadRequestSchema,
  uploadResponseSchema,
  type UploadPurpose,
} from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { createUpload, validateUploadRequest } from '@/lib/storage';

// 여기에 없는 purpose는 권한과 상관없이 validateUploadRequest가 400으로 막는다
const PURPOSE_PERMISSIONS: Partial<Record<UploadPurpose, AdminPermission>> = {
  BANNER: 'CMS',
  CMS_BODY: 'CMS',
  CMS_THUMBNAIL: 'CMS',
  COURSE_THUMBNAIL: 'COURSES',
  INSTRUCTOR: 'COHORTS_EDIT',
};

// POST /api/uploads/admin (12번): 관리자 화면의 이미지 업로드 주소 발급. 권한은 purpose마다 다르다(21번).
export const POST = createRouteHandler({
  body: uploadRequestSchema,
  response: dataResponse(uploadResponseSchema),
  handler: async ({ request, body }) => {
    await requireAdmin(request.headers, PURPOSE_PERMISSIONS[body.purpose]);
    validateUploadRequest('admin', body);
    return { data: await createUpload(body) };
  },
});
