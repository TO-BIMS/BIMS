import type { Ok } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';

/** POST /api/members/[id]/unban (10번 admin) */
export const unbanMember = async (memberId: string): Promise<Ok> => {
  const response = await axiosInstance.post<{ data: Ok }>(`/members/${memberId}/unban`);
  return response.data.data;
};
