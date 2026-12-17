import { averageAttendanceRate } from './average-attendance-rate';

describe('averageAttendanceRate', () => {
  it('반올림한 값을 평균해 첫째 자리까지, null은 빼고 모두 null이면 null', () => {
    expect(averageAttendanceRate([66.7, 33.3, 33.3])).toBe(44.4);
    expect(averageAttendanceRate([100, null, 50])).toBe(75);
    expect(averageAttendanceRate([null])).toBeNull();
    expect(averageAttendanceRate([])).toBeNull();
  });
});
