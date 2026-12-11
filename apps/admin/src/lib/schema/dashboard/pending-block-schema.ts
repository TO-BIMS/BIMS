import { z } from 'zod';

/** 15번 `PendingBlock` (GET /api/dashboard/pending) */
export const pendingBlockSchema = z.object({
  /** 08번 미확인 목록 수 */
  unconfirmedAttendance: z.int().min(0),
  /** status SUBMITTED */
  submittedApplications: z.int().min(0),
  /** status OPEN */
  openInquiries: z.int().min(0),
});

export type PendingBlock = z.infer<typeof pendingBlockSchema>;
