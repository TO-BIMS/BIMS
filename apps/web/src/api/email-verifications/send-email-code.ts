import type { Ok } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';
import type { EmailVerificationRequest } from '@/lib/schema/email-verifications';

/** POST /api/email-verifications (13번) → 201 Ok */
export const sendEmailCode = async (request: EmailVerificationRequest): Promise<Ok> => {
  const response = await axiosInstance.post<{ data: Ok }>('/email-verifications', request);
  return response.data.data;
};
