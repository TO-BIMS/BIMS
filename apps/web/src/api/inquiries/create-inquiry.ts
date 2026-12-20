import type { Ok } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';
import type { CreateInquiryRequest } from '@/lib/schema/inquiries';

/** POST /api/inquiries (11번) → 201 Ok */
export const createInquiry = async (request: CreateInquiryRequest): Promise<Ok> => {
  const response = await axiosInstance.post<{ data: Ok }>('/inquiries', request);
  return response.data.data;
};
