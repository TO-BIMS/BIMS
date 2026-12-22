import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import {
  attendanceRowSchema,
  scheduleAttendanceQuerySchema,
  scheduleAttendanceSchema,
  updateAttendanceRequestSchema,
} from '@/lib/schema/attendance';
import { getScheduleAttendance, updateAttendance } from '@/lib/server/attendance';
import { recordAudit } from '@/lib/server/audit';

// GET /api/attendances?scheduleId= (08번): 전체 관리자. 지난 날짜도 조회
export const GET = createRouteHandler({
  query: scheduleAttendanceQuerySchema,
  response: dataResponse(scheduleAttendanceSchema),
  handler: async ({ request, query }) => {
    await requireAdmin(request.headers, 'ATTENDANCE');
    return { data: await getScheduleAttendance(query.scheduleId) };
  },
});

// PUT /api/attendances (08번): 전체 관리자. source ADMIN + history, 감사 로그
export const PUT = createRouteHandler({
  body: updateAttendanceRequestSchema,
  response: dataResponse(attendanceRowSchema),
  handler: async ({ request, body }) => {
    const admin = await requireAdmin(request.headers, 'ATTENDANCE');
    const data = await updateAttendance(body, admin.session.user.id);
    await recordAudit(admin, {
      action: 'ATTENDANCE',
      targetId: data.attendanceId!,
      summary: `출결 1건 수정 (${data.studentName})`,
    });
    return { data };
  },
});
