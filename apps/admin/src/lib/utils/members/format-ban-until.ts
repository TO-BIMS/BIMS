import type { IsoDateTime } from '@repo/db/schemas';

import { formatDotDate, toKstDate } from '@/lib/utils/date';

/** 차단 만료일 표시. 만료일이 없으면 관리자가 해제할 때까지다 */
export const formatBanUntil = (expiresAt: IsoDateTime | null) => {
  if (!expiresAt) return '해제 시까지';
  return formatDotDate(toKstDate(expiresAt));
};
