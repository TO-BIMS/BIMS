import type { IsoDate } from '@repo/db/schemas';

const DAY_MS = 24 * 60 * 60 * 1000;
const addDays = (date: IsoDate, days: number) =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

/** 그 날짜가 든 주의 월요일과 일요일 */
export const getWeekRange = (date: IsoDate) => {
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay(); // 일요일 0
  const from = addDays(date, -((weekday + 6) % 7));
  return { from, to: addDays(from, 6) };
};
