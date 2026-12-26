import { axiosInstance } from '@/api/core';
import type {
  ReportExportListQuery,
  ReportExportPage,
  ReportPreviewRequest,
  ReportRequest,
} from '@/lib/schema/reports';

/** GET /api/reports/exports?page= (14번, 최신순) */
export const getReportExports = async (query: ReportExportListQuery): Promise<ReportExportPage> => {
  const response = await axiosInstance.get<ReportExportPage>('/reports/exports', { params: query });
  return response.data;
};

/** POST /api/reports (14번). 성공 응답은 파일이고, 파일 이름은 서버가 정한다 */
export const exportReport = async (
  request: ReportRequest,
): Promise<{ file: Blob; fileName: string }> => {
  const response = await axiosInstance.post<Blob>('/reports', request, { responseType: 'blob' });
  const [, encodedName = ''] = String(response.headers['content-disposition']).split("UTF-8''");
  return { file: response.data, fileName: decodeURIComponent(encodedName) };
};

/** POST /api/reports/preview (14번). 항상 PDF이고 내보내기 기록에 남지 않는다 */
export const previewReport = async (request: ReportPreviewRequest): Promise<Blob> => {
  const response = await axiosInstance.post<Blob>('/reports/preview', request, {
    responseType: 'blob',
  });
  return response.data;
};
