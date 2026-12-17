import { describe, expect, it } from 'vitest';

import { getDistanceFromPeriod } from './get-distance-from-period';
import { kstDateToUtc, utcToKstDate } from './kst-date';

describe('KST 날짜 변환', () => {
  it('KST 날짜는 그날 KST 00:00(UTC 전날 15:00)으로 저장한다', () => {
    expect(kstDateToUtc('2026-12-01').toISOString()).toBe('2026-11-30T15:00:00.000Z');
  });

  it('UTC 14:59는 KST 같은 날 23:59, 15:00은 다음 날', () => {
    expect(utcToKstDate(new Date('2026-12-01T14:59:00Z'))).toBe('2026-12-01');
    expect(utcToKstDate(new Date('2026-12-01T15:00:00Z'))).toBe('2026-12-02');
    expect(utcToKstDate(kstDateToUtc('2027-01-01'))).toBe('2027-01-01');
  });
});

describe('getDistanceFromPeriod', () => {
  const at = (time: string) => new Date(`2026-12-01T${time}:00+09:00`);
  const period = { startAt: at('09:00'), endAt: at('12:00') };

  it('구간 안(시작·종료 시각 포함)은 0, 밖은 가까운 끝까지의 거리', () => {
    expect(getDistanceFromPeriod(period, at('09:00'))).toBe(0);
    expect(getDistanceFromPeriod(period, at('12:00'))).toBe(0);
    expect(getDistanceFromPeriod(period, at('08:59'))).toBe(60_000);
    expect(getDistanceFromPeriod(period, at('12:01'))).toBe(60_000);
  });
});
