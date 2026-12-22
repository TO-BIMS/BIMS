import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { studentAttendanceQuerySchema, studentAttendanceSchema } from '@/lib/schema/students';
import { getStudentAttendance } from '@/lib/server/students';

// GET /api/students/[id]/attendance (07번): STUDENTS_VIEW 권한. 출결 요약 + 전체 출결 기록(페이지)
export const GET = createRouteHandler({
  params: z.object({ id: idParam }),
  query: studentAttendanceQuerySchema,
  response: dataResponse(studentAttendanceSchema),
  handler: async ({ request, params, query }) => {
    await requireAdmin(request.headers, 'STUDENTS_VIEW');
    return { data: await getStudentAttendance(params.id, query) };
  },
});
