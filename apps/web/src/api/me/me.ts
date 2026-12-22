import { axiosInstance } from '@/api/core';
import type { Me, UpdateMeRequest, WithdrawRequest } from '@/lib/schema/me';

/** GET /api/me (10번). 비로그인은 401 */
export const getMe = async (): Promise<Me> => {
  const response = await axiosInstance.get<{ data: Me }>('/me');
  return response.data.data;
};

/** PATCH /api/me (10번). 보낸 항목만 바꾼다 */
export const updateMe = async (request: UpdateMeRequest): Promise<Me> => {
  const response = await axiosInstance.patch<{ data: Me }>('/me', request);
  return response.data.data;
};

/** DELETE /api/me (10번). 회원 탈퇴 */
export const withdraw = async (request: WithdrawRequest): Promise<void> => {
  await axiosInstance.delete('/me', { data: request });
};
