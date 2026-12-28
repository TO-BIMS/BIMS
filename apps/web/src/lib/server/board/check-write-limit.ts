import 'server-only';

import { apiErrors } from '@repo/api';
import { countRateLimit } from '@repo/db';
import { evaluateRateLimit, getRemainingMinutes } from '@repo/utils';

import { BOARD_WRITE_RATE_LIMITS } from '@/lib/constants';

/** 글·댓글 작성 횟수 제한. 같은 강의실의 수강생이 함께 막히지 않게 IP가 아니라 회원으로 센다 */
export const checkWriteLimit = async (
  target: keyof typeof BOARD_WRITE_RATE_LIMITS,
  userId: string,
) => {
  const rule = BOARD_WRITE_RATE_LIMITS[target];
  const now = new Date();
  const record = await countRateLimit(`${target}:${userId}`, rule.windowMs, now);
  const decision = record && evaluateRateLimit(record, rule, now);
  if (decision && decision.limited) {
    const minutes = getRemainingMinutes(decision.retryAfterSec);
    throw apiErrors.rateLimited(
      decision.retryAfterSec,
      `${rule.name}은 10분에 ${rule.max}개까지 쓸 수 있습니다. ${minutes}분 후 다시 시도해 주세요.`,
    );
  }
};
