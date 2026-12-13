import { diffIsoDates } from './diff-iso-dates';
import { toKstDate } from './to-kst-date';

describe('날짜 유틸', () => {
  it('diffIsoDates', () => {
    expect(diffIsoDates('2026-12-01', '2026-12-01')).toBe(0);
    expect(diffIsoDates('2026-12-01', '2027-01-31')).toBe(61);
    expect(diffIsoDates('2026-12-02', '2026-12-01')).toBe(-1);
  });

  it('toKstDate: UTC 15:00은 다음 날 KST', () => {
    expect(toKstDate('2026-12-11T14:59:59.000Z')).toBe('2026-12-11');
    expect(toKstDate('2026-12-11T15:00:00.000Z')).toBe('2026-12-12');
  });
});
