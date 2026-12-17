import { createRouteHandler } from '@repo/api';

import { requireAdmin } from '@/lib/auth';
import { reportPreviewRequestSchema } from '@/lib/schema/reports';
import { buildReportData, renderPdf } from '@/lib/server/reports';
import { getOperationSettings } from '@/lib/server/settings';

// POST /api/reports/preview (14번): admin+. 항상 PDF, 내보내기 기록과 감사 로그를 남기지 않는다
export const POST = createRouteHandler({
  body: reportPreviewRequestSchema,
  handler: async ({ request, body }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    const settings = await getOperationSettings();
    const data = await buildReportData(body, settings, admin.session.user.name, new Date());
    return new Response(new Uint8Array(await renderPdf(data)), {
      headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': 'inline' },
    });
  },
});
