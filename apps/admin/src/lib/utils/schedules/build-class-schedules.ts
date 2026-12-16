import { KOREAN_HOLIDAYS, WEEKDAYS, type Weekday } from '@repo/db/constants';
import type { ClassTime } from '@repo/db/schemas';

type ClassScheduleInput = {
  title: string;
  /** KST 날짜 'YYYY-MM-DD'. from부터 to까지(둘 다 포함) */
  from: string;
  to: string;
  classTime: ClassTime;
  /** 공휴일 휴강 시각 */
  now: Date;
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** 'YYYY-MM-DD'의 요일. 날짜만 다루므로 UTC 자정으로 계산해도 같다 */
const weekdayOf = (isoDate: string): Weekday => {
  const sundayFirst = new Date(`${isoDate}T00:00:00Z`).getUTCDay();
  return WEEKDAYS[(sundayFirst + 6) % 7]!;
};

const nextDate = (isoDate: string) =>
  new Date(Date.parse(`${isoDate}T00:00:00Z`) + DAY_MS).toISOString().slice(0, 10);

/**
 * 04번 "수업 일정 자동 생성": 기간 × 수업 요일마다 CLASS 일정 하나(KST 수업 시간 → UTC).
 * 공휴일은 만들 때부터 휴강(canceledAt)으로 둔다.
 */
export const buildClassSchedules = ({ title, from, to, classTime, now }: ClassScheduleInput) => {
  const schedules = [];
  for (let date = from; date <= to; date = nextDate(date)) {
    if (!classTime.days.includes(weekdayOf(date))) continue;
    schedules.push({
      type: 'CLASS' as const,
      source: 'AUTO' as const,
      title,
      startAt: new Date(`${date}T${classTime.start}:00+09:00`),
      endAt: new Date(`${date}T${classTime.end}:00+09:00`),
      ...(KOREAN_HOLIDAYS[date] ? { canceledAt: now } : {}),
    });
  }
  return schedules;
};
