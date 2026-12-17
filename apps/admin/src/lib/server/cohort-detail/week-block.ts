import 'server-only';

import { utcToKstDate } from '@repo/utils';

import type { WeekBlock } from '@/lib/schema/dashboard';
import { listSchedules } from '@/lib/server/schedules';

const DAY_MS = 24 * 60 * 60 * 1000;
const addDays = (date: string, days: number) =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

/** 15번 `WeekBlock`: 이번 주(월~일, KST) 주요 일정. 문구는 캘린더의 주요 일정 그대로 */
export const getWeekBlock = async (now: Date): Promise<WeekBlock> => {
  const today = utcToKstDate(now);
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay(); // 일요일 0
  const from = addDays(today, -((weekday + 6) % 7));
  const to = addDays(from, 6);
  const schedules = await listSchedules({ from, to });
  return {
    from,
    to,
    items: schedules.map(({ startAt, type, title, cohortId, cohortName }) => {
      const date = utcToKstDate(new Date(startAt));
      return { date: date < from ? from : date, type, title, cohortId, cohortName };
    }),
  };
};
