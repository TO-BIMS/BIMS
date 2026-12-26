import { z } from 'zod';

const count = z.int().min(0);

/** 15번 `PendingBlock` (GET /api/dashboard/pending) */
export const pendingBlockSchema = z.object({
  /** 08번 미확인 목록 수 */
  unconfirmed: z.object({ total: count, yesterday: count, today: count }),
  /** status SUBMITTED. APPLICATIONS 권한이 없으면 null */
  submitted: z.object({ total: count, cohortNames: z.array(z.string()) }).nullable(),
  /** status REVIEWING. APPLICATIONS 권한이 없으면 null */
  reviewing: z.object({ total: count, withPortfolio: count }).nullable(),
  /** status OPEN */
  inquiries: z.object({ total: count, over24h: count }),
  /** 게시판 신고 중 status PENDING */
  reports: z.object({ total: count, posts: count, comments: count }),
});

export type PendingBlock = z.infer<typeof pendingBlockSchema>;
