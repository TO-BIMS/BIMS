import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminStudentDetailSchema } from '@/lib/schema/students';
import { recordAudit } from '@/lib/server/audit';
import { restoreStudent, toDetail } from '@/lib/server/students';

// POST /api/students/[id]/restore (07번): STUDENTS_EDIT 권한. 하차 상태가 아니면 409 NOT_DROPPED
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(adminStudentDetailSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, 'STUDENTS_EDIT');
    const data = await toDetail(await restoreStudent(params.id, admin.session.user.id));
    await recordAudit(admin, {
      action: 'STUDENT',
      targetId: params.id,
      summary: `수강생 1명 복귀 처리 (${data.name})`,
    });
    return { data };
  },
});
