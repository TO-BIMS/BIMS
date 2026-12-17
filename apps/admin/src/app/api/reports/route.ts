import { ApiError, createRouteHandler } from '@repo/api';

import { requireAdmin } from '@/lib/auth';
import { REPORT_ALLOWED_FORMATS } from '@/lib/constants';
import { reportRequestSchema } from '@/lib/schema/reports';
import { recordAudit } from '@/lib/server/audit';
import { buildReportData, renderPdf, renderXlsx, saveReportExport } from '@/lib/server/reports';
import { getOperationSettings } from '@/lib/server/settings';

const FILE_TYPES = {
  PDF: { mime: 'application/pdf', extension: 'pdf', label: 'PDF' },
  XLSX: {
    mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    extension: 'xlsx',
    label: 'Excel',
  },
};

// POST /api/reports (14번): admin+. 파일을 만들고 기록을 저장한 뒤 내려 준다
export const POST = createRouteHandler({
  body: reportRequestSchema,
  handler: async ({ request, body }) => {
    const admin = await requireAdmin(request.headers, ['super_admin', 'admin']);
    if (!REPORT_ALLOWED_FORMATS[body.type].includes(body.format)) {
      throw new ApiError(
        400,
        'UNSUPPORTED_FORMAT',
        '이 보고서는 선택한 형식으로 내보낼 수 없습니다.',
      );
    }
    const now = new Date();
    const { id, name } = admin.session.user;
    const data = await buildReportData(body, await getOperationSettings(), name, now);
    const file = await (body.format === 'PDF' ? renderPdf(data) : renderXlsx(data));
    await saveReportExport(body, id, now);

    const { mime, extension, label } = FILE_TYPES[body.format];
    // SPEC: 20 PM 결정(2026-12-17) 형식 이름은 PDF·Excel, targetId 없음
    await recordAudit(admin, {
      action: 'REPORT',
      summary: `${data.cohortName} ${data.title} ${label} 내보내기`,
    });
    const fileName = `${data.title}_${data.cohortName}_${body.from}_${body.to}.${extension}`;
    return new Response(new Uint8Array(file), {
      headers: {
        'Content-Type': mime,
        'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}`,
      },
    });
  },
});
