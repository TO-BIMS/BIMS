import { shiftMonth } from '@/lib/utils/schedules';

type CohortPeriod = { startDate: string; endDate: string };

/** 'YYYY-MM' → 그달 1일 ~ 말일 */
export const getMonthDates = (month: string) => {
  const [year, monthNumber] = month.split('-').map(Number);
  const lastDay = new Date(Date.UTC(year!, monthNumber!, 0));
  return { from: `${month}-01`, to: lastDay.toISOString().slice(0, 10) };
};

/** 개강한 달부터 종강한 달까지의 선택지. '2026년 12월' */
export const toMonthOptions = ({ startDate, endDate }: CohortPeriod) => {
  const options = [];
  let month = startDate.slice(0, 7);
  while (month <= endDate.slice(0, 7)) {
    const [year, monthNumber] = month.split('-');
    options.push({ value: month, label: `${year}년 ${Number(monthNumber)}월` });
    month = shiftMonth(month, 1);
  }
  return options;
};

/** 처음 고를 달. 이번 달, 종강했으면 마지막 달, 개강 전이면 첫 달 */
export const getDefaultMonth = ({ startDate, endDate }: CohortPeriod, today: string) => {
  if (today < startDate) return startDate.slice(0, 7);
  if (today > endDate) return endDate.slice(0, 7);
  return today.slice(0, 7);
};
