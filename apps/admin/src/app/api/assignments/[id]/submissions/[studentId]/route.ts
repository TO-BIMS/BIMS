import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import {
  assignmentSubmissionRowSchema,
  updateSubmissionRequestSchema,
} from '@/lib/schema/cohort-detail';
import { recordAudit } from '@/lib/server/audit';
import { updateSubmission } from '@/lib/server/cohort-detail';

// PUT /api/assignments/[id]/submissions/[studentId] (19번): admin+. 409 STUDENT_DROPPED·SUBMISSION_HAS_FILE
export const PUT = createRouteHandler({
  params: z.object({ id: idParam, studentId: idParam }),
  body: updateSubmissionRequestSchema,
  response: dataResponse(assignmentSubmissionRowSchema),
  handler: async ({ request, params, body }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const { data, label } = await updateSubmission(
      params.id,
      params.studentId,
      body.submitted,
      admin.session.user.id,
    );
    await recordAudit(admin, {
      action: 'ASSIGNMENT',
      targetId: params.id,
      summary: `${label} ${body.submitted ? '제출 체크' : '제출 체크 해제'} (${data.studentName})`,
    });
    return { data };
  },
});
