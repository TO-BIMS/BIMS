import { axiosInstance } from '@/api/core';
import type { AdminCohortListItem } from '@/lib/schema/cohorts';

/** GET /api/cohorts (04번). 모든 과정의 기수, 개강일 내림차순 */
export const getCohorts = async (): Promise<AdminCohortListItem[]> => {
  const response = await axiosInstance.get<{ data: AdminCohortListItem[] }>('/cohorts');
  return response.data.data;
};
