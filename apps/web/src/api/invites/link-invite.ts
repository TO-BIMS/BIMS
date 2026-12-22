import { axiosInstance } from '@/api/core';
import type { LinkInviteRequest, LinkInviteResponse } from '@/lib/schema/invites';

/** POST /api/invites/[code]/link (06번) */
export const linkInvite = async (
  code: string,
  request: LinkInviteRequest,
): Promise<LinkInviteResponse> => {
  const response = await axiosInstance.post<{ data: LinkInviteResponse }>(
    `/invites/${code}/link`,
    request,
  );
  return response.data.data;
};
