import type { IsoDate, IsoDateTime } from '@repo/db/schemas';

import { toKstDate } from './to-kst-date';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

const kstTimeFormat = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** '2026-12-20T00:00:00.000Z' → '09:00' (KST) */
export const formatKstTime = (value: IsoDateTime) => kstTimeFormat.format(new Date(value));

/** '2026-12-16' → '2026.12.16'. IsoDate는 이미 KST 날짜라서 시간대를 바꾸지 않는다 */
export const formatDotDate = (value: IsoDate) => value.replaceAll('-', '.');

/** '2026-12-16' → '2026.12.16 (수)' */
export const formatDotDateWithWeekday = (value: IsoDate) =>
  `${formatDotDate(value)} (${WEEKDAYS[new Date(`${value}T00:00:00Z`).getUTCDay()]})`;

/** '2026-12-16' → '12.16 (수)' */
export const formatMonthDayWithWeekday = (value: IsoDate) =>
  formatDotDateWithWeekday(value).slice(5);

/** '2026-12-16T02:42:00.000Z' → '12.16 11:42' (KST) */
export const formatKstMonthDayTime = (value: IsoDateTime) =>
  `${formatDotDate(toKstDate(value)).slice(5)} ${formatKstTime(value)}`;

/** '2026-12-16T02:42:00.000Z' → '2026.12.16 11:42' (KST) */
export const formatKstDateTime = (value: IsoDateTime) =>
  `${formatDotDate(toKstDate(value))} ${formatKstTime(value)}`;

/** 표의 "일시" 칸. '2026-12-25T06:00:00.000Z' → '2026-12-25 / 15:00' (KST) */
export const formatKstDateTimeCell = (value: IsoDateTime) =>
  `${toKstDate(value)} / ${formatKstTime(value)}`;
