import { axiosInstance } from '@/api/core';
import type { CohortMonitorDetail, CohortStudent } from '@/lib/schema/cohort-detail';

/** GET /api/cohorts/[id]/monitor (19번) */
export const getCohortMonitor = async (cohortId: string): Promise<CohortMonitorDetail> => {
  const response = await axiosInstance.get<{ data: CohortMonitorDetail }>(
    `/cohorts/${cohortId}/monitor`,
  );
  return response.data.data;
};

/** GET /api/cohorts/[id]/students (19번). 이름순, 하차 포함 */
export const getCohortStudents = async (cohortId: string): Promise<CohortStudent[]> => {
  const response = await axiosInstance.get<{ data: CohortStudent[] }>(
    `/cohorts/${cohortId}/students`,
  );
  return response.data.data;
};
