import { axiosInstance } from '@/api/core';
import type { AdminMe } from '@/lib/schema/admin-users';

/** GET /api/admin-users/me (02번). 로그인한 관리자 본인과 권한 */
export const getAdminMe = async (): Promise<AdminMe> => {
  const response = await axiosInstance.get<{ data: AdminMe }>('/admin-users/me');
  return response.data.data;
};
