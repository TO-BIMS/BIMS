import { axiosInstance } from '@/api/core';
import type { OperationSettings } from '@/lib/schema/settings';

/** GET /api/settings (20번, super_admin). 저장한 적이 없으면 기본값 */
export const getSettings = async (): Promise<OperationSettings> => {
  const response = await axiosInstance.get<{ data: OperationSettings }>('/settings');
  return response.data.data;
};

/** PUT /api/settings (20번). 세 값을 모두 바꾼다 */
export const saveSettings = async (request: OperationSettings): Promise<OperationSettings> => {
  const response = await axiosInstance.put<{ data: OperationSettings }>('/settings', request);
  return response.data.data;
};
