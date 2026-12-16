import { describe, expect, it } from 'vitest';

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
