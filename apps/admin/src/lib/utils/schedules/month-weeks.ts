const DAY_MS = 24 * 60 * 60 * 1000;

/** 'YYYY-MM'에서 diff달 옮긴 'YYYY-MM' */
export const shiftMonth = (month: string, diff: number) => {
  const [year, monthNumber] = month.split('-').map(Number);
  return new Date(Date.UTC(year!, monthNumber! - 1 + diff, 1)).toISOString().slice(0, 7);
};

/** 그 달을 덮는 주(일~토) 목록. 앞뒤 달 날짜도 채운다. 날짜만 다루므로 UTC로 계산해도 같다 */
export const getMonthWeeks = (month: string) => {
  const first = Date.parse(`${month}-01T00:00:00Z`);
  const nextMonth = Date.parse(`${shiftMonth(month, 1)}-01T00:00:00Z`);
  let day = first - new Date(first).getUTCDay() * DAY_MS;
  const weeks: string[][] = [];
  while (day < nextMonth) {
    const week = [];
    for (let weekday = 0; weekday < 7; weekday += 1) {
      week.push(new Date(day).toISOString().slice(0, 10));
      day += DAY_MS;
    }
    weeks.push(week);
  }
  return weeks;
};

/** 달력에 보이는 첫날 ~ 마지막 날. 서버 prefetch와 화면 조회가 같은 키를 쓰도록 한 곳에서 정한다 */
export const getMonthRange = (month: string) => {
  const weeks = getMonthWeeks(month);
  return { from: weeks[0]![0]!, to: weeks.at(-1)![6]! };
};
