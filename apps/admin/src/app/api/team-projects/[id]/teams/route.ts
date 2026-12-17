import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { teamRequestSchema, teamSchema } from '@/lib/schema/cohort-detail';
import { recordAudit } from '@/lib/server/audit';
import { saveTeam } from '@/lib/server/cohort-detail';

// POST /api/team-projects/[id]/teams (19번): admin+. 409 STUDENT_ALREADY_IN_TEAM
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  body: teamRequestSchema,
  response: dataResponse(teamSchema),
  status: 201,
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const { data, label } = await saveTeam(params.id, body);
    await recordAudit(admin, {
      action: 'TEAM_PROJECT',
      targetId: params.id,
      summary: `${label} 팀 생성`,
    });
    return { data };
  },
});
