import { formatKstDate, formatKstTimeRange } from './format-kst';

describe('KST 표시', () => {
  it('UTC 시각을 한국 날짜와 시각으로 바꾼다', () => {
    expect(formatKstDate('2026-12-10T15:00:00.000Z')).toBe('12월 11일 (금)');
    expect(formatKstTimeRange('2026-12-10T15:00:00.000Z', '2026-12-11T09:00:00.000Z')).toBe(
      '00:00 ~ 18:00',
    );
  });
});
