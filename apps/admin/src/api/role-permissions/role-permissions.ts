import { axiosInstance } from '@/api/core';
import type { RolePermissions } from '@/lib/schema/role-permissions';

/** GET /api/role-permissions (21번, super_admin). 저장한 적이 없으면 기본값 */
export const getRolePermissions = async (): Promise<RolePermissions> => {
  const response = await axiosInstance.get<{ data: RolePermissions }>('/role-permissions');
  return response.data.data;
};

/** PUT /api/role-permissions (21번). admin·manager 전체를 바꾼다 */
export const saveRolePermissions = async (request: RolePermissions): Promise<RolePermissions> => {
  const response = await axiosInstance.put<{ data: RolePermissions }>('/role-permissions', request);
  return response.data.data;
};
