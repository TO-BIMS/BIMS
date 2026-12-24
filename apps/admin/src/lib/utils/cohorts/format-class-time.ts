import { WEEKDAYS } from '@repo/db/constants';
import type { ClassTime } from '@repo/db/schemas';

const DAY_LABELS = { MON: '월', TUE: '화', WED: '수', THU: '목', FRI: '금', SAT: '토', SUN: '일' };

/** 이어진 요일은 '월~금', 떨어진 요일은 '월·수·금' (2026-12-24 PM 결정). days는 요일 순이다 */
export const formatClassTime = ({ days, start, end }: ClassTime) => {
  const first = days[0]!;
  const last = days.at(-1)!;
  const isContinuous =
    days.length > 1 && WEEKDAYS.indexOf(last) - WEEKDAYS.indexOf(first) === days.length - 1;
  const dayText = isContinuous
    ? `${DAY_LABELS[first]}~${DAY_LABELS[last]}`
    : days.map((day) => DAY_LABELS[day]).join('·');
  return `${dayText} ${start} ~ ${end}`;
};
