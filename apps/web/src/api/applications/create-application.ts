import type { Ok } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';
import type { CreateApplicationRequest } from '@/lib/schema/applications';

/** POST /api/applications (05번) → 201 Ok */
export const createApplication = async (request: CreateApplicationRequest): Promise<Ok> => {
  const response = await axiosInstance.post<{ data: Ok }>('/applications', request);
  return response.data.data;
};
