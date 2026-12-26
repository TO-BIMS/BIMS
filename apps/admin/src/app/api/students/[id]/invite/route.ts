import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { sendInviteResponseSchema } from '@/lib/schema/invites';
import { recordAudit } from '@/lib/server/audit';
import { resendStudentInvite } from '@/lib/server/students';

// POST /api/students/[id]/invite (06·07번): STUDENTS_EDIT 권한. 이전 코드 무효 + 새 코드 + 초대 메일
export const POST = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(sendInviteResponseSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, 'STUDENTS_EDIT');
    const { data, name } = await resendStudentInvite(params.id);
    await recordAudit(admin, {
      action: 'STUDENT',
      targetId: params.id,
      summary: `수강생 1명 초대 재발송 (${name})`,
    });
    return { data };
  },
});
