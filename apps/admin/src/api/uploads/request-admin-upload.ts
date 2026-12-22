import type { UploadRequest, UploadResponse } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';

export const requestAdminUpload = async (request: UploadRequest): Promise<UploadResponse> => {
  const response = await axiosInstance.post<{ data: UploadResponse }>('/uploads/admin', request);
  return response.data.data;
};
