import 'server-only';

import { apiErrors } from '@repo/api';
import { connectDB, countRateLimit } from '@repo/db';
import { evaluateRateLimit, getClientIp } from '@repo/utils';

import { PUBLIC_FORM_RATE_LIMIT, type PublicForm } from '@/lib/constants';

/**
 * 공개 POST 횟수 제한 (00번 "공개 POST 보호"): IP당 10분 5회, 폼마다 따로 센다.
 * 넘으면 429 RATE_LIMITED + retryAfterSec를 던진다. 시각은 서버 시간만 쓴다.
 */
export const checkPublicFormRateLimit = async (headers: Headers, form: PublicForm) => {
  const now = new Date();
  await connectDB();
  const key = `${form}:${getClientIp(headers)}`;
  const record = await countRateLimit(key, PUBLIC_FORM_RATE_LIMIT.windowMs, now);
  if (!record) {
    return;
  }
  const decision = evaluateRateLimit(record, PUBLIC_FORM_RATE_LIMIT, now);
  if (decision.limited) {
    throw apiErrors.rateLimited(decision.retryAfterSec);
  }
};
