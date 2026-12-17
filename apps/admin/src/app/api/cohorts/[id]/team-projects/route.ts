import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { teamProjectRequestSchema, teamProjectSchema } from '@/lib/schema/cohort-detail';
import { recordAudit } from '@/lib/server/audit';
import { createTeamProject, listTeamProjects } from '@/lib/server/cohort-detail';

const params = z.object({ id: idParam });

// GET /api/cohorts/[id]/team-projects (19번): 전체 관리자. 차수 순, 팀 포함
export const GET = createRouteHandler({
  params,
  response: dataResponse(z.array(teamProjectSchema)),
  handler: async ({ request, params }) => {
    await requireAdmin(request.headers);
    return { data: await listTeamProjects(params.id) };
  },
});

// POST /api/cohorts/[id]/team-projects (19번): admin+. 차수는 서버가 매긴다
export const POST = createRouteHandler({
  params,
  body: teamProjectRequestSchema,
  response: dataResponse(teamProjectSchema),
  status: 201,
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const { data, label } = await createTeamProject(params.id, body);
    await recordAudit(admin, {
      action: 'TEAM_PROJECT',
      targetId: data.id,
      summary: `${label} 생성`,
    });
    return { data };
  },
});
