import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { teamRequestSchema, teamSchema } from '@/lib/schema/cohort-detail';
import { recordAudit } from '@/lib/server/audit';
import { deleteTeam, saveTeam } from '@/lib/server/cohort-detail';

const params = z.object({ id: idParam, teamId: idParam });

// PUT /api/team-projects/[id]/teams/[teamId] (19번): ASSIGNMENTS 권한. 전체 교체, 409 STUDENT_ALREADY_IN_TEAM
export const PUT = createRouteHandler({
  params,
  body: teamRequestSchema,
  response: dataResponse(teamSchema),
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, 'ASSIGNMENTS');
    const { data, label } = await saveTeam(params.id, body, params.teamId);
    await recordAudit(admin, {
      action: 'TEAM_PROJECT',
      targetId: params.id,
      summary: `${label} 팀 수정`,
    });
    return { data };
  },
});

// DELETE /api/team-projects/[id]/teams/[teamId] (19번): ASSIGNMENTS 권한
export const DELETE = createRouteHandler({
  params,
  response: dataResponse(okSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, 'ASSIGNMENTS');
    const { label } = await deleteTeam(params.id, params.teamId);
    await recordAudit(admin, {
      action: 'TEAM_PROJECT',
      targetId: params.id,
      summary: `${label} 팀 삭제`,
    });
    return { data: { ok: true as const } };
  },
});
