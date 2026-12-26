import { axiosInstance } from '@/api/core';
import type { Banner } from '@/lib/schema/cms';

/** GET /api/banners (09번). 활성 배너만 order 순 */
export const getBanners = async (): Promise<Banner[]> => {
  const response = await axiosInstance.get<{ data: Banner[] }>('/banners');
  return response.data.data;
};
