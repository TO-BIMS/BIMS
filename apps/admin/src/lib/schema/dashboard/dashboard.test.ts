import { AT, ID } from '../test-fixtures';
import { riskBlockSchema } from './risk-block-schema';
import { weekBlockSchema } from './week-block-schema';

describe('15번 대시보드', () => {
  it('RiskBlock: attendanceRate null(수업일 0) 가능', () => {
    expect(
      riskBlockSchema.safeParse({
        students: [
          {
            studentId: ID,
            name: '홍길동',
            cohortId: ID,
            cohortName: 'FE 16기',
            attendanceRate: null,
            consecutiveAbsences: 2,
            lateEarlyCount: 2,
            level: 'ALERT',
            reasons: ['CONSECUTIVE_ABSENCE', 'NEAR_LATE_THRESHOLD'],
          },
        ],
      }).success,
    ).toBe(true);
  });

  it('WeekBlock: 04번 Schedule 재사용', () => {
    expect(
      weekBlockSchema.safeParse({
        from: '2026-12-07',
        to: '2026-12-13',
        schedules: [
          {
            id: ID,
            cohortId: null,
            cohortName: null,
            type: 'HOLIDAY',
            title: '휴일',
            startAt: AT,
            endAt: AT,
            recurrenceId: null,
            source: 'MANUAL',
            canceledAt: null,
          },
        ],
      }).success,
    ).toBe(true);
  });
});
