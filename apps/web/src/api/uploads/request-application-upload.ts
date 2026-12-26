import type { UploadRequest, UploadResponse } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';

/** POST /api/uploads/application (12번). 비로그인 신청용 포트폴리오 업로드 주소 발급 */
export const requestApplicationUpload = async (request: UploadRequest): Promise<UploadResponse> => {
  const response = await axiosInstance.post<{ data: UploadResponse }>(
    '/uploads/application',
    request,
  );
  return response.data.data;
};
