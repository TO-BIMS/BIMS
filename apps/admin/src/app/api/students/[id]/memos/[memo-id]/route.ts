import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminStudentDetailSchema } from '@/lib/schema/students';
import { recordAudit } from '@/lib/server/audit';
import { deleteStudentMemo, toDetail } from '@/lib/server/students';

// DELETE /api/students/[id]/memos/[memo-id] (07번): STUDENTS_EDIT 권한. 없는 메모면 404
export const DELETE = createRouteHandler({
  params: z.object({ id: idParam, 'memo-id': idParam }),
  response: dataResponse(adminStudentDetailSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, 'STUDENTS_EDIT');
    const data = await toDetail(await deleteStudentMemo(params.id, params['memo-id']));
    await recordAudit(admin, {
      action: 'STUDENT',
      targetId: params.id,
      summary: `수강생 1명 메모 삭제 (${data.name})`,
    });
    return { data };
  },
});
