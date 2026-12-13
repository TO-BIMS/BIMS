import { axiosInstance } from '@/api/core';
import type { Me } from '@/lib/schema/me';

/** GET /api/me (10번). 비로그인은 401 */
export const getMe = async (): Promise<Me> => {
  const response = await axiosInstance.get<{ data: Me }>('/me');
  return response.data.data;
};
