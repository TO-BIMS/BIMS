import { formatReportPeriod } from './format-report-period';
import { getDefaultMonth, getMonthDates, toMonthOptions } from './report-months';

const cohort = { startDate: '2026-11-30', endDate: '2027-02-01' };

describe('보고서의 달', () => {
  it('해를 넘기는 기수도 개강한 달부터 종강한 달까지 보여 준다', () => {
    expect(toMonthOptions(cohort)).toEqual([
      { value: '2026-11', label: '2026년 11월' },
      { value: '2026-12', label: '2026년 12월' },
      { value: '2027-01', label: '2027년 1월' },
      { value: '2027-02', label: '2027년 2월' },
    ]);
  });

  it.each([
    ['진행 중이면 이번 달', '2026-12-26', '2026-12'],
    ['종강일이면 그달', '2027-02-01', '2027-02'],
    ['종강했으면 마지막 달', '2027-03-05', '2027-02'],
    ['개강 전이면 첫 달', '2026-10-01', '2026-11'],
  ])('기본값: %s', (_name, today, month) => {
    expect(getDefaultMonth(cohort, today)).toBe(month);
  });

  it('1일 ~ 말일', () => {
    expect(getMonthDates('2026-12')).toEqual({ from: '2026-12-01', to: '2026-12-31' });
    expect(getMonthDates('2028-02')).toEqual({ from: '2028-02-01', to: '2028-02-29' });
  });
});

it.each([
  ['MONTHLY_ATTENDANCE', '2026-12-01', '2026-12-31', '2026.12'],
  ['MONTHLY_ATTENDANCE', '2026-11-23', '2026-12-23', '2026.11 ~ 2026.12'],
  ['ATTENDANCE_RATE', '2026-12-01', '2026-12-31', '2026.12.01 ~ 2026.12.31'],
  ['DROPOUTS', '2026-12-01', '2026-12-01', '2026.12.01 ~ 2026.12.01'],
  ['ROSTER', '2026-12-26', '2026-12-26', null],
] as const)('기록의 기간: %s %s ~ %s', (type, periodFrom, periodTo, text) => {
  expect(formatReportPeriod({ type, periodFrom, periodTo })).toBe(text);
});
