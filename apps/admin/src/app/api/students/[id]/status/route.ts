import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminStudentDetailSchema, changeStudentStatusRequestSchema } from '@/lib/schema/students';
import { recordAudit } from '@/lib/server/audit';
import { changeStudentStatus, toDetail } from '@/lib/server/students';

// POST /api/students/[id]/status (07번): STUDENTS_EDIT 권한. 409 STUDENT_DROPPED·SAME_STATUS
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  body: changeStudentStatusRequestSchema,
  response: dataResponse(adminStudentDetailSchema),
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, 'STUDENTS_EDIT');
    const data = await toDetail(await changeStudentStatus(params.id, body, admin.session.user.id));
    await recordAudit(admin, {
      action: 'STUDENT',
      targetId: params.id,
      summary: `수강생 1명 상태 변경 (${data.name})`,
    });
    return { data };
  },
});
