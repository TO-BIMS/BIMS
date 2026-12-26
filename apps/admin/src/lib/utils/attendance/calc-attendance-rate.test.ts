import { describe, expect, it } from 'vitest';

import { calcAttendanceRate } from './calc-attendance-rate';

const counts = { classDays: 20, late: 0, earlyLeave: 0, absent: 0, unconfirmed: 0 };

describe('calcAttendanceRate (14번)', () => {
  it('수업일수 0이면 null', () => {
    expect(calcAttendanceRate({ ...counts, classDays: 0 })).toBeNull();
  });

  it('지각·조퇴 3회 = 결석 1회, 2회는 깎지 않는다', () => {
    expect(calcAttendanceRate({ ...counts, late: 2, earlyLeave: 1 })).toBe(95);
    expect(calcAttendanceRate({ ...counts, late: 2 })).toBe(100);
  });

  it('미확인은 결석으로 계산하고 소수점 첫째 자리까지 반올림', () => {
    expect(
      calcAttendanceRate({ classDays: 3, late: 0, earlyLeave: 0, absent: 0, unconfirmed: 1 }),
    ).toBe(66.7);
  });
});
