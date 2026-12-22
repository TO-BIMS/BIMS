import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminStudentDetailSchema, createStudentMemoRequestSchema } from '@/lib/schema/students';
import { recordAudit } from '@/lib/server/audit';
import { addStudentMemo, toDetail } from '@/lib/server/students';

// POST /api/students/[id]/memos (07번): STUDENTS_EDIT 권한. 감사 로그에 메모 내용은 넣지 않는다
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  body: createStudentMemoRequestSchema,
  response: dataResponse(adminStudentDetailSchema),
  status: 201,
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, 'STUDENTS_EDIT');
    const data = await toDetail(
      await addStudentMemo(params.id, body.content, admin.session.user.id),
    );
    await recordAudit(admin, {
      action: 'STUDENT',
      targetId: params.id,
      summary: `수강생 1명 메모 추가 (${data.name})`,
    });
    return { data };
  },
});
