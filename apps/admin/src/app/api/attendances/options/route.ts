import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';

import { requireAdmin } from '@/lib/auth';
import { attendanceOptionsQuerySchema, attendanceOptionsSchema } from '@/lib/schema/attendance';
import { getAttendanceOptions } from '@/lib/server/attendance';

// GET /api/attendances/options (08번): 전체 관리자. 그 기수의 그날 수업 일정
export const GET = createRouteHandler({
  query: attendanceOptionsQuerySchema,
  response: dataResponse(attendanceOptionsSchema),
  handler: async ({ request, query }) => {
    await requireAdmin(request.headers, 'ATTENDANCE');
    return { data: await getAttendanceOptions(query.cohortId, query.date) };
  },
});
