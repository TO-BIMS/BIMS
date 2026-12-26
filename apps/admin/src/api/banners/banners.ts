import type { Ok } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';
import type { AdminBanner, BannerRequest, UpdateBannerRequest } from '@/lib/schema/banners';

export const getBanners = async (): Promise<AdminBanner[]> => {
  const response = await axiosInstance.get<{ data: AdminBanner[] }>('/banners');

  return response.data.data;
};

export const deleteBanner = async (bannerId: string): Promise<Ok> => {
  const response = await axiosInstance.delete<{ data: Ok }>(`/banners/${bannerId}`);
  return response.data.data;
};

export const updateBanner = async (
  bannerId: string,
  request: UpdateBannerRequest,
): Promise<AdminBanner> => {
  const response = await axiosInstance.patch<{ data: AdminBanner }>(
    `/banners/${bannerId}`,
    request,
  );
  return response.data.data;
};

export const createBanner = async (request: BannerRequest): Promise<AdminBanner> => {
  const response = await axiosInstance.post<{ data: AdminBanner }>('/banners', request);
  return response.data.data;
};

export const saveBannerOrder = async (ids: string[]): Promise<AdminBanner[]> => {
  const response = await axiosInstance.put<{ data: AdminBanner[] }>('/banners/order', { ids });
  return response.data.data;
};
