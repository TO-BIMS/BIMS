import { axiosInstance } from '@/api/core';
import type { MemberListQuery, MemberPage } from '@/lib/schema/members';

/** GET /api/members?status=&q=&page= (10번 admin, 가입 최신순) */
export const getMembers = async (query: MemberListQuery): Promise<MemberPage> => {
  const response = await axiosInstance.get<MemberPage>('/members', { params: query });
  return response.data;
};
