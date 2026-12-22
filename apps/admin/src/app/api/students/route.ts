import { createRouteHandler } from '@repo/api';
import { pageResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { adminStudentListItemSchema, studentListQuerySchema } from '@/lib/schema/students';
import { listStudents } from '@/lib/server/students';

// GET /api/students (07번): STUDENTS_VIEW 권한. 이름순, 기수·상태·인증 여부·검색어 필터
export const GET = createRouteHandler({
  query: studentListQuerySchema,
  response: pageResponse(adminStudentListItemSchema),
  handler: async ({ request, query }) => {
    await requireAdmin(request.headers, 'STUDENTS_VIEW');
    return listStudents(query);
  },
});
