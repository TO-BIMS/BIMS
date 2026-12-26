import { axiosInstance } from '@/api/core';
import type {
  AdminCohortDetail,
  AdminCohortListItem,
  CohortRequest,
  UpdateCohortRequest,
} from '@/lib/schema/cohorts';

/** GET /api/cohorts (04번). 모든 과정의 기수, 개강일 내림차순 */
export const getCohorts = async (): Promise<AdminCohortListItem[]> => {
  const response = await axiosInstance.get<{ data: AdminCohortListItem[] }>('/cohorts');
  return response.data.data;
};

export const createCohort = async (request: CohortRequest): Promise<AdminCohortDetail> => {
  const response = await axiosInstance.post<{ data: AdminCohortDetail }>('/cohorts', request);
  return response.data.data;
};

/** 전체 교체. courseId를 보내면 400이다 (04번) */
export const updateCohort = async (
  id: string,
  request: UpdateCohortRequest,
): Promise<AdminCohortDetail> => {
  const response = await axiosInstance.patch<{ data: AdminCohortDetail }>(
    `/cohorts/${id}`,
    request,
  );
  return response.data.data;
};
