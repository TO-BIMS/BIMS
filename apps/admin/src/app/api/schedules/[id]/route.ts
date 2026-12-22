import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import {
  deleteScheduleResponseSchema,
  scheduleScopeQuerySchema,
  updateScheduleRequestSchema,
  updateScheduleResponseSchema,
} from '@/lib/schema/schedules';
import { recordAudit } from '@/lib/server/audit';
import { deleteSchedules, updateSchedules } from '@/lib/server/schedules';

const params = z.object({ id: idParam });

// PATCH /api/schedules/[id] (04번 admin): SCHEDULES_EDIT 권한. ?scope=one|following
export const PATCH = createRouteHandler({
  params,
  query: scheduleScopeQuerySchema,
  body: updateScheduleRequestSchema,
  response: dataResponse(updateScheduleResponseSchema),
  handler: async ({ request, params, query, body }) => {
    const admin = await requireAdmin(request.headers, 'SCHEDULES_EDIT');
    const data = await updateSchedules(params.id, body, query.scope);
    await recordAudit(admin, {
      action: 'SCHEDULE',
      targetId: params.id,
      summary: `일정 ${data.updatedCount}건 수정`,
    });
    return { data };
  },
});

// DELETE /api/schedules/[id] (04번 admin): SCHEDULES_EDIT 권한. 출결이 있는 일정이 섞이면 409
export const DELETE = createRouteHandler({
  params,
  query: scheduleScopeQuerySchema,
  response: dataResponse(deleteScheduleResponseSchema),
  handler: async ({ request, params, query }) => {
    const admin = await requireAdmin(request.headers, 'SCHEDULES_EDIT');
    const data = await deleteSchedules(params.id, query.scope);
    await recordAudit(admin, {
      action: 'SCHEDULE',
      targetId: params.id,
      summary: `일정 ${data.deletedCount}건 삭제`,
    });
    return { data };
  },
});
