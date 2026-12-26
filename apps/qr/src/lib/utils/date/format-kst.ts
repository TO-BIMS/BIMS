import type { IsoDateTime } from '@repo/db/schemas';

const timeFormat = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const dateFormat = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  month: 'long',
  day: 'numeric',
  weekday: 'short',
});

/** '2026-12-11T00:58:00.000Z' → '09:58' (KST) */
export const formatKstTime = (value: IsoDateTime) => timeFormat.format(new Date(value));

/** 수업 시간 '09:00 ~ 18:00' (KST) */
export const formatKstTimeRange = (startAt: IsoDateTime, endAt: IsoDateTime) =>
  `${formatKstTime(startAt)} ~ ${formatKstTime(endAt)}`;

/** '2026-12-11T00:00:00.000Z' → '12월 11일 (금)' (KST) */
export const formatKstDate = (value: IsoDateTime) => dateFormat.format(new Date(value));
