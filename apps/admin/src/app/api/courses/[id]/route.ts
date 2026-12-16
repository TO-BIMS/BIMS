import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminCourseSchema, updateCourseRequestSchema } from '@/lib/schema/courses';
import { recordAudit } from '@/lib/server/audit';
import { deleteCourse, updateCourse } from '@/lib/server/courses';

const params = z.object({ id: idParam });

// PATCH /api/courses/[id] (04번 admin): admin+. slug를 바꾸면 기수 주소가 모두 바뀐다(리다이렉트 없음)
export const PATCH = createRouteHandler({
  params,
  body: updateCourseRequestSchema,
  response: dataResponse(adminCourseSchema),
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const data = await updateCourse(params.id, body);
    await recordAudit(admin, { action: 'COURSE', targetId: params.id, summary: '과정 1개 수정' });
    return { data };
  },
});

// DELETE /api/courses/[id] (04번 admin): admin+. 기수가 있으면 409 COURSE_HAS_COHORTS
export const DELETE = createRouteHandler({
  params,
  response: dataResponse(okSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    await deleteCourse(params.id);
    await recordAudit(admin, { action: 'COURSE', targetId: params.id, summary: '과정 1개 삭제' });
    return { data: { ok: true as const } };
  },
});
