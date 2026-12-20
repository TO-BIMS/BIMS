import type { Weekday } from '@repo/db/constants';

const DAY_LABELS: Record<Weekday, string> = {
  MON: '월',
  TUE: '화',
  WED: '수',
  THU: '목',
  FRI: '금',
  SAT: '토',
  SUN: '일',
};
const WEEKDAYS_ONLY = 'MON,TUE,WED,THU,FRI';

type ClassTime = { days: Weekday[]; start: string; end: string };

/** 메인 카드 "수업 시간". 월~금이면 '평일', 아니면 '월·수·금' (예: '평일 09:00 ~ 18:00') */
export const formatClassTime = ({ days, start, end }: ClassTime) => {
  const dayText =
    days.join(',') === WEEKDAYS_ONLY ? '평일' : days.map((day) => DAY_LABELS[day]).join('·');
  return `${dayText} ${start} ~ ${end}`;
};
