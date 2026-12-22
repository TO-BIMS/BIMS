import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminStudentDetailSchema, updateStudentRequestSchema } from '@/lib/schema/students';
import { recordAudit } from '@/lib/server/audit';
import { findStudent, toDetail, updateStudent } from '@/lib/server/students';

const params = z.object({ id: idParam });

// GET /api/students/[id] (07번): STUDENTS_VIEW 권한. 상세 + 코드·상태·정보 이력 + 메모
export const GET = createRouteHandler({
  params,
  response: dataResponse(adminStudentDetailSchema),
  handler: async ({ request, params }) => {
    await requireAdmin(request.headers, 'STUDENTS_VIEW');
    return { data: await toDetail(await findStudent(params.id)) };
  },
});

// PATCH /api/students/[id] (07번): STUDENTS_EDIT 권한. 바뀐 값이 없으면 이력·감사 로그를 남기지 않는다
export const PATCH = createRouteHandler({
  params,
  body: updateStudentRequestSchema,
  response: dataResponse(adminStudentDetailSchema),
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, 'STUDENTS_EDIT');
    const { data, changed } = await updateStudent(params.id, body, admin.session.user.id);
    if (changed) {
      await recordAudit(admin, {
        action: 'STUDENT',
        targetId: params.id,
        summary: `수강생 1명 정보 수정 (${data.name})`,
      });
    }
    return { data };
  },
});
