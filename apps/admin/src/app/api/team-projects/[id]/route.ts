import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { teamProjectRequestSchema, teamProjectSchema } from '@/lib/schema/cohort-detail';
import { recordAudit } from '@/lib/server/audit';
import { deleteTeamProject, updateTeamProject } from '@/lib/server/cohort-detail';

const params = z.object({ id: idParam });

// PATCH /api/team-projects/[id] (19번): admin+. 이름·기간 전체 교체
export const PATCH = createRouteHandler({
  params,
  body: teamProjectRequestSchema,
  response: dataResponse(teamProjectSchema),
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const { data, label } = await updateTeamProject(params.id, body);
    await recordAudit(admin, {
      action: 'TEAM_PROJECT',
      targetId: params.id,
      summary: `${label} 수정`,
    });
    return { data };
  },
});

// DELETE /api/team-projects/[id] (19번): admin+. 팀이 있으면 409 TEAM_PROJECT_HAS_TEAMS
export const DELETE = createRouteHandler({
  params,
  response: dataResponse(okSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const { label } = await deleteTeamProject(params.id);
    await recordAudit(admin, {
      action: 'TEAM_PROJECT',
      targetId: params.id,
      summary: `${label} 삭제`,
    });
    return { data: { ok: true as const } };
  },
});
