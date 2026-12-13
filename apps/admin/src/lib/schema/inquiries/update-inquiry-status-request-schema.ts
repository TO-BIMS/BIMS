import { INQUIRY_STATUSES } from '@repo/db/constants';
import { z } from 'zod';

/** 11번 `UpdateInquiryStatusRequest` (PATCH /api/inquiries/[id]) */
export const updateInquiryStatusRequestSchema = z.object({ status: z.enum(INQUIRY_STATUSES) });

export type UpdateInquiryStatusRequest = z.infer<typeof updateInquiryStatusRequestSchema>;
