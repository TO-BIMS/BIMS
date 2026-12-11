import type { UploadRequest, UploadResponse } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';

/** POST /api/uploads/member (12번). 게시판·프로필 이미지 업로드 주소 발급 */
export const requestMemberUpload = async (request: UploadRequest): Promise<UploadResponse> => {
  const response = await axiosInstance.post<{ data: UploadResponse }>('/uploads/member', request);
  return response.data.data;
};
