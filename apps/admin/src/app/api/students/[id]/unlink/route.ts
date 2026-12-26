import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { recordAudit } from '@/lib/server/audit';
import { unlinkStudent } from '@/lib/server/students';

// POST /api/students/[id]/unlink (06·07번): STUDENTS_EDIT 권한. 연결된 계정이 없으면 409 NOT_LINKED
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(okSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, 'STUDENTS_EDIT');
    const student = await unlinkStudent(params.id);
    await recordAudit(admin, {
      action: 'STUDENT',
      targetId: params.id,
      summary: `수강생 1명 계정 연결 해제 (${student.name})`,
    });
    return { data: { ok: true as const } };
  },
});
