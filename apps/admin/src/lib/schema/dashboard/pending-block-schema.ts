import { z } from 'zod';

const count = z.int().min(0);

/** 15번 `PendingBlock` (GET /api/dashboard/pending) */
export const pendingBlockSchema = z.object({
  /** 08번 미확인 목록 수 */
  unconfirmed: z.object({ total: count, yesterday: count, today: count }),
  /** status SUBMITTED. manager는 null */
  submitted: z.object({ total: count, cohortNames: z.array(z.string()) }).nullable(),
  /** status REVIEWING. manager는 null */
  reviewing: z.object({ total: count, withPortfolio: count }).nullable(),
  /** status OPEN */
  inquiries: z.object({ total: count, over24h: count }),
});

export type PendingBlock = z.infer<typeof pendingBlockSchema>;
