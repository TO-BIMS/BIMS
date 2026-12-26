import type { AttendanceFinalStatus } from '@repo/db/constants';

import { getRiskReasons } from './get-risk-reasons';
import { summarizeAttendance } from './summarize-attendance';

const settings = { attendanceRateMin: 80, consecutiveAbsenceAlert: 3, lateCountAlert: 4 };
const days = (status: AttendanceFinalStatus, count: number) =>
  Array.from({ length: count }, () => status);

describe('출석률과 기준 미달 (14번 완료 기준)', () => {
  it('수업 20일, 결석 1·지각 4·조퇴 2 → 85.0%, 미확인 1건은 결석으로', () => {
    const statuses = [
      ...days('ABSENT', 1),
      ...days('LATE', 4),
      ...days('EARLY_LEAVE', 2),
      ...days('PRESENT', 13),
    ];
    expect(summarizeAttendance(statuses).attendanceRate).toBe(85);
    expect(
      summarizeAttendance([...statuses.slice(0, -1), 'UNCONFIRMED' as const]).attendanceRate,
    ).toBe(80);
  });

  it('출석률: 기준 미만이면 미달, 기준과 같으면 아니다', () => {
    // 결석 161/800 = 79.9%, 160/800 = 80.0%
    const rate = (absent: number) =>
      getRiskReasons([...days('ABSENT', absent), ...days('PRESENT', 800 - absent)], settings);
    expect(rate(161)).toEqual(['LOW_RATE']);
    expect(rate(160)).toEqual([]);
  });

  it('연속 결석은 최근부터 세고 미확인도 결석, 2일은 아니다', () => {
    const present = days('PRESENT', 30);
    expect(getRiskReasons([...present, 'ABSENT', 'UNCONFIRMED', 'ABSENT'], settings)).toEqual([
      'CONSECUTIVE_ABSENCE',
    ]);
    expect(getRiskReasons([...present, 'ABSENT', 'ABSENT'], settings)).toEqual([]);
    expect(getRiskReasons([...days('ABSENT', 3), ...present], settings)).toEqual([]);
  });

  it('누적 지각 4회는 미달, 3회는 아니다. 조퇴는 세지 않는다', () => {
    const present = days('PRESENT', 30);
    expect(getRiskReasons([...days('LATE', 4), ...present], settings)).toEqual(['LATE_COUNT']);
    expect(getRiskReasons([...days('LATE', 3), ...present], settings)).toEqual([]);
    expect(getRiskReasons([...days('EARLY_LEAVE', 4), ...present], settings)).toEqual([]);
  });

  it('설정을 바꾸면 판정도 바뀌고, 수업일수 0이면 미달이 아니다', () => {
    const statuses = [...days('PRESENT', 30), ...days('ABSENT', 2)];
    expect(getRiskReasons(statuses, { ...settings, consecutiveAbsenceAlert: 2 })).toEqual([
      'CONSECUTIVE_ABSENCE',
    ]);
    expect(getRiskReasons([], settings)).toEqual([]);
  });
});
