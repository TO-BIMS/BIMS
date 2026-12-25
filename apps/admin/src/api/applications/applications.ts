import { axiosInstance } from '@/api/core';
import type {
  AdminApplicationDetail,
  AdminApplicationPage,
  ApplicationListQuery,
  PortfolioUrlResponse,
} from '@/lib/schema/applications';

/** GET /api/applications?cohortId=&status=&q=&page= (05번 admin, 신청일 내림차순) */
export const getApplications = async (
  query: ApplicationListQuery,
): Promise<AdminApplicationPage> => {
  const response = await axiosInstance.get<AdminApplicationPage>('/applications', {
    params: query,
  });
  return response.data;
};

export const getApplication = async (id: string): Promise<AdminApplicationDetail> => {
  const response = await axiosInstance.get<{ data: AdminApplicationDetail }>(`/applications/${id}`);
  return response.data.data;
};

/** 접수 → 검토 중. 메일은 보내지 않는다 */
export const reviewApplication = async (id: string): Promise<AdminApplicationDetail> => {
  const response = await axiosInstance.post<{ data: AdminApplicationDetail }>(
    `/applications/${id}/review`,
  );
  return response.data.data;
};

/** 5분짜리 다운로드 주소. 처리된 신청은 410 */
export const getPortfolioUrl = async (id: string): Promise<PortfolioUrlResponse> => {
  const response = await axiosInstance.get<{ data: PortfolioUrlResponse }>(
    `/applications/${id}/portfolio`,
  );
  return response.data.data;
};
