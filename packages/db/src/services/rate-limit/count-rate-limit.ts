import { getRateLimitWindowStart } from '@repo/utils';

import { PublicFormRateLimit } from '../../models/public-form-rate-limits';

const DUPLICATE_KEY = 11000;

const isDuplicateKeyError = (error: unknown) =>
  typeof error === 'object' &&
  error !== null &&
  (error as { code?: unknown }).code === DUPLICATE_KEY;

/**
 * 횟수 제한 카운터 (00번 "공개 POST 보호", 08번 QR 스캔). 기록은 `public_form_rate_limits`.
 * 창이 살아 있으면 +1, 없거나 끝났으면 새 창을 1로 연다. 같은 key를 동시에 열면 한 번 더 시도한다.
 */
export const countRateLimit = async (key: string, windowMs: number, now: Date) => {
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
