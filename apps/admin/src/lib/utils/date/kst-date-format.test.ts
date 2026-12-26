import {
  formatDotDate,
  formatDotDateWithWeekday,
  formatKstDateTime,
  formatKstDateTimeCell,
  formatKstMonthDayTime,
  formatKstTime,
  formatMonthDayWithWeekday,
} from './kst-date-format';

it('formatKstTime: UTC 시각을 한국 시간으로 바꾸고, 자정은 00:00이다', () => {
  expect(formatKstTime('2026-12-20T00:00:00.000Z')).toBe('09:00');
  expect(formatKstTime('2026-12-20T15:00:00.000Z')).toBe('00:00');
});

it('formatKstMonthDayTime: 한국 시간으로 날짜가 넘어가면 다음 날로 보인다', () => {
  expect(formatKstMonthDayTime('2026-12-16T02:42:00.000Z')).toBe('12.16 11:42');
  expect(formatKstMonthDayTime('2026-12-16T15:30:00.000Z')).toBe('12.17 00:30');
});

it('formatKstDateTime: 한국 시간으로 해가 넘어가면 다음 해로 보인다', () => {
  expect(formatKstDateTime('2026-12-31T15:30:00.000Z')).toBe('2027.01.01 00:30');
});

it('날짜를 점으로 나누고 요일을 붙인다', () => {
  expect(formatDotDate('2026-12-16')).toBe('2026.12.16');
  expect(formatDotDateWithWeekday('2026-12-16')).toBe('2026.12.16 (수)');
  expect(formatMonthDayWithWeekday('2026-12-20')).toBe('12.20 (일)');
});

it('formatKstDateTimeCell: 한국 시간으로 해가 넘어가면 다음 해로 보인다', () => {
  expect(formatKstDateTimeCell('2026-12-31T15:30:00.000Z')).toBe('2027-01-01 / 00:30');
});
