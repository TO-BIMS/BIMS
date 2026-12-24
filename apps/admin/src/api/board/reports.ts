import { axiosInstance } from '@/api/core';
import type {
  AdminBoardReport,
  AdminBoardReportListQuery,
  AdminBoardReportPage,
} from '@/lib/schema/board';

/** GET /api/board/reports?status=&targetType=&page= (10번 admin "신고" 탭, 최신순) */
export const getReports = async (
  query: AdminBoardReportListQuery,
): Promise<AdminBoardReportPage> => {
  const response = await axiosInstance.get<AdminBoardReportPage>('/board/reports', {
    params: query,
  });
  return response.data;
};

/** GET /api/board/reports/[id] (10번 admin 신고 검토 페이지) */
export const getReport = async (reportId: string): Promise<AdminBoardReport> => {
  const response = await axiosInstance.get<{ data: AdminBoardReport }>(
    `/board/reports/${reportId}`,
  );
  return response.data.data;
};

/** POST /api/board/reports/[id]/approve (10번 admin) */
export const approveReport = async (reportId: string): Promise<AdminBoardReport> => {
  const response = await axiosInstance.post<{ data: AdminBoardReport }>(
    `/board/reports/${reportId}/approve`,
  );
  return response.data.data;
};

/** POST /api/board/reports/[id]/reject (10번 admin) */
export const rejectReport = async (reportId: string): Promise<AdminBoardReport> => {
  const response = await axiosInstance.post<{ data: AdminBoardReport }>(
    `/board/reports/${reportId}/reject`,
  );
  return response.data.data;
};
