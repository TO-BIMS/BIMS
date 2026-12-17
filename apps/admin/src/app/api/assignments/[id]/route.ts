import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { assignmentRequestSchema, assignmentSchema } from '@/lib/schema/cohort-detail';
import { recordAudit } from '@/lib/server/audit';
import { deleteAssignment, updateAssignment } from '@/lib/server/cohort-detail';

const params = z.object({ id: idParam });

// PATCH /api/assignments/[id] (19번): admin+. 전체 교체
export const PATCH = createRouteHandler({
  params,
  body: assignmentRequestSchema,
  response: dataResponse(assignmentSchema),
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const { data, label } = await updateAssignment(params.id, body);
    await recordAudit(admin, {
      action: 'ASSIGNMENT',
      targetId: params.id,
      summary: `${label} 수정`,
    });
    return { data };
  },
});

// DELETE /api/assignments/[id] (19번): admin+. 제출이 있으면 409 ASSIGNMENT_HAS_SUBMISSIONS
export const DELETE = createRouteHandler({
  params,
  response: dataResponse(okSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const { label } = await deleteAssignment(params.id);
    await recordAudit(admin, {
      action: 'ASSIGNMENT',
      targetId: params.id,
      summary: `${label} 삭제`,
    });
    return { data: { ok: true as const } };
  },
});
