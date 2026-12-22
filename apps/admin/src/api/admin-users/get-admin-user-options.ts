import { axiosInstance } from '@/api/core';
import type { AdminUserOption } from '@/lib/schema/admin-users';

/** GET /api/admin-users/options (04번, admin+). 연차·병가의 관리자 선택지 */
export const getAdminUserOptions = async (): Promise<AdminUserOption[]> => {
  const response = await axiosInstance.get<{ data: AdminUserOption[] }>('/admin-users/options');
  return response.data.data;
};
