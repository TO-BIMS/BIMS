import type { Ok } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';
import type {
  AdminUser,
  CreateAdminUserRequest,
  SetAdminPasswordRequest,
  UpdateAdminUserRequest,
} from '@/lib/schema/admin-users';

/** GET /api/admin-users (02번, super_admin). 생성순, 페이지 없음 */
export const getAdminUsers = async (): Promise<AdminUser[]> => {
  const response = await axiosInstance.get<{ data: AdminUser[] }>('/admin-users');
  return response.data.data;
};

export const createAdminUser = async (request: CreateAdminUserRequest): Promise<AdminUser> => {
  const response = await axiosInstance.post<{ data: AdminUser }>('/admin-users', request);
  return response.data.data;
};

export const updateAdminUser = async (
  id: string,
  request: UpdateAdminUserRequest,
): Promise<AdminUser> => {
  const response = await axiosInstance.patch<{ data: AdminUser }>(`/admin-users/${id}`, request);
  return response.data.data;
};

export const setAdminPassword = async (
  id: string,
  request: SetAdminPasswordRequest,
): Promise<Ok> => {
  const response = await axiosInstance.post<{ data: Ok }>(`/admin-users/${id}/password`, request);
  return response.data.data;
};

export const deleteAdminUser = async (id: string): Promise<Ok> => {
  const response = await axiosInstance.delete<{ data: Ok }>(`/admin-users/${id}`);
  return response.data.data;
};
