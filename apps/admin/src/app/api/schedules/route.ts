import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import {
  createScheduleRequestSchema,
  createScheduleResponseSchema,
  scheduleListQuerySchema,
  scheduleSchema,
} from '@/lib/schema/schedules';
import { recordAudit } from '@/lib/server/audit';
import { createSchedules, listSchedules } from '@/lib/server/schedules';

// GET /api/schedules (04번 admin): 전체 관리자. cohortId가 없으면 주요 일정, 있으면 기수 캘린더
export const GET = createRouteHandler({
  query: scheduleListQuerySchema,
  response: dataResponse(z.array(scheduleSchema)),
  handler: async ({ request, query }) => {
    await requireAdmin(request.headers);
    return { data: await listSchedules(query) };
  },
});

// POST /api/schedules (04번 admin): SCHEDULES_EDIT 권한. 반복은 펼쳐 저장하고 공휴일은 건너뛴다
export const POST = createRouteHandler({
  body: createScheduleRequestSchema,
  response: dataResponse(createScheduleResponseSchema),
  status: 201,
  handler: async ({ request, body }) => {
    const admin = await requireAdmin(request.headers, 'SCHEDULES_EDIT');
    const data = await createSchedules(body);
    await recordAudit(admin, {
      action: 'SCHEDULE',
      targetId: data.recurrenceId ?? undefined,
      summary: `일정 ${data.createdCount}건 등록`,
    });
    return { data };
  },
});
