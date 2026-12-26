import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminStudentDetailSchema, dropStudentRequestSchema } from '@/lib/schema/students';
import { recordAudit } from '@/lib/server/audit';
import { dropStudent, toDetail } from '@/lib/server/students';

// POST /api/students/[id]/drop (07번): STUDENTS_EDIT 권한. 쓰지 않은 초대 코드도 무효로
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  body: dropStudentRequestSchema,
  response: dataResponse(adminStudentDetailSchema),
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, 'STUDENTS_EDIT');
    const data = await toDetail(await dropStudent(params.id, body, admin.session.user.id));
    await recordAudit(admin, {
      action: 'STUDENT',
      targetId: params.id,
      summary: `수강생 1명 하차 처리 (${data.name})`,
    });
    return { data };
  },
});
