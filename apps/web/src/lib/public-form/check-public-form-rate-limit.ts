import 'server-only';

import { apiErrors } from '@repo/api';
import { connectDB, PublicFormRateLimit } from '@repo/db';
import { getClientIp } from '@repo/utils';

import { PUBLIC_FORM_RATE_LIMIT, type PublicForm } from '@/lib/constants';
import { evaluateRateLimit, getRateLimitWindowStart } from '@/lib/utils/rate-limit';

const DUPLICATE_KEY = 11000;

const isDuplicateKeyError = (error: unknown) =>
  typeof error === 'object' &&
  error !== null &&
  (error as { code?: unknown }).code === DUPLICATE_KEY;

/** 창이 살아 있으면 +1, 없거나 끝났으면 새 창을 1로 연다. 같은 key를 동시에 열면 한 번 더 시도한다 */
const countRequest = async (key: string, now: Date) => {
  const { windowMs } = PUBLIC_FORM_RATE_LIMIT;
  const inWindow = await PublicFormRateLimit.findOneAndUpdate(
    { key, windowStart: { $gt: getRateLimitWindowStart(windowMs, now) } },
    { $inc: { count: 1 } },
    { new: true },
  ).lean();
  if (inWindow) {
    return inWindow;
  }
  const openWindow = () =>
    PublicFormRateLimit.findOneAndUpdate(
      { key, windowStart: { $lte: getRateLimitWindowStart(windowMs, now) } },
      { $set: { count: 1, windowStart: now, expiresAt: new Date(now.getTime() + windowMs) } },
      { new: true, upsert: true },
    ).lean();
  try {
    return await openWindow();
  } catch (error) {
    // 다른 요청이 방금 같은 key로 새 창을 열었다 → 그 창에 센다
    if (!isDuplicateKeyError(error)) {
      throw error;
    }
    return PublicFormRateLimit.findOneAndUpdate(
      { key },
      { $inc: { count: 1 } },
      { new: true },
    ).lean();
  }
};

/**
 * 공개 POST 횟수 제한 (00번 "공개 POST 보호"): IP당 10분 5회, 폼마다 따로 센다.
 * 넘으면 429 RATE_LIMITED + retryAfterSec를 던진다. 시각은 서버 시간만 쓴다.
 */
export const checkPublicFormRateLimit = async (headers: Headers, form: PublicForm) => {
  const now = new Date();
  await connectDB();
  const record = await countRequest(`${form}:${getClientIp(headers)}`, now);
  if (!record) {
    return;
  }
  const decision = evaluateRateLimit(record, PUBLIC_FORM_RATE_LIMIT, now);
  if (decision.limited) {
    throw apiErrors.rateLimited(decision.retryAfterSec);
  }
};
