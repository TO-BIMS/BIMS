import 'server-only';

import { apiErrors } from '@repo/api';
import { connectDB, countRateLimit } from '@repo/db';
import { evaluateRateLimit } from '@repo/utils';

import { PUBLIC_FORM_RATE_LIMIT } from '@/lib/constants';

/** key마다 10분 5회. 넘으면 429 RATE_LIMITED + retryAfterSec를 던진다. 시각은 서버 시간만 쓴다 */
export const checkRateLimit = async (key: string) => {
  const now = new Date();
  await connectDB();
  const record = await countRateLimit(key, PUBLIC_FORM_RATE_LIMIT.windowMs, now);
  if (!record) {
    return;
  }
  const decision = evaluateRateLimit(record, PUBLIC_FORM_RATE_LIMIT, now);
  if (decision.limited) {
    throw apiErrors.rateLimited(decision.retryAfterSec);
  }
};
