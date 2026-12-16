import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminCourseSchema, createCourseRequestSchema } from '@/lib/schema/courses';
import { recordAudit } from '@/lib/server/audit';
import { createCourse, listAdminCourses } from '@/lib/server/courses';

// GET /api/courses (04번 admin): admin+. order 순
export const GET = createRouteHandler({
  response: dataResponse(z.array(adminCourseSchema)),
  handler: async ({ request }) => {
    await requireAdmin(request.headers, ['super_admin', 'admin']);
    return { data: await listAdminCourses() };
  },
});

// POST /api/courses (04번 admin): admin+. slug·code 중복은 409
export const POST = createRouteHandler({
  body: createCourseRequestSchema,
  response: dataResponse(adminCourseSchema),
  status: 201,
  handler: async ({ request, body }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const data = await createCourse(body);
    await recordAudit(admin, { action: 'COURSE', targetId: data.id, summary: '과정 1개 생성' });
    return { data };
  },
});
