import { getWeekRange } from './get-week-range';

describe('getWeekRange: 월요일부터 일요일까지', () => {
  it.each([
    ['월요일', '2026-12-14'],
    ['목요일', '2026-12-17'],
    ['일요일', '2026-12-20'],
  ])('%s', (_, date) => {
    expect(getWeekRange(date)).toEqual({ from: '2026-12-14', to: '2026-12-20' });
  });
});
