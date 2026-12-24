import type { Ok } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';
import type { BanRequest } from '@/lib/schema/members';

/** POST /api/members/[id]/ban (10번 admin) */
export const banMember = async (memberId: string, request: BanRequest): Promise<Ok> => {
  const response = await axiosInstance.post<{ data: Ok }>(`/members/${memberId}/ban`, request);
  return response.data.data;
};
