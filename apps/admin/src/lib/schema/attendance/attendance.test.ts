import { AT, ID } from '../test-fixtures';
import { attendanceGridQuerySchema } from './attendance-grid-query-schema';
import { attendanceRowSchema } from './attendance-row-schema';
import { updateAttendanceRequestSchema } from './update-attendance-request-schema';

describe('08번 admin 출결', () => {
  it('AttendanceRow: 기록 없음(전부 null)과 phone 같은 개인정보가 결과에 없음', () => {
    const parsed = attendanceRowSchema.parse({
      studentId: ID,
      studentName: '홍길동',
      attendanceId: null,
      checkInAt: null,
      entryResult: null,
      checkOutAt: null,
      exitResult: null,
      finalStatus: null,
      source: null,
      updatedAt: null,
      phone: '01012345678',
    });
    expect(parsed).not.toHaveProperty('phone');
    expect(
      attendanceRowSchema.safeParse({
        ...parsed,
        finalStatus: 'PRESENT',
        source: 'QR',
        updatedAt: AT,
      }).success,
    ).toBe(true);
  });

  it('AttendanceGridQuery: 최대 62일', () => {
    expect(
      attendanceGridQuerySchema.safeParse({ cohortId: ID, from: '2026-12-01', to: '2027-01-31' })
        .success,
    ).toBe(true);
    expect(
      attendanceGridQuerySchema.safeParse({ cohortId: ID, from: '2026-12-01', to: '2027-02-01' })
        .success,
    ).toBe(false);
  });

  it('UpdateAttendanceRequest: UNCONFIRMED로는 바꿀 수 없다, 사유 필수', () => {
    const body = { scheduleId: ID, studentId: ID, finalStatus: 'EXCUSED', reason: '병가' };
    expect(updateAttendanceRequestSchema.safeParse(body).success).toBe(true);
    expect(
      updateAttendanceRequestSchema.safeParse({ ...body, finalStatus: 'UNCONFIRMED' }).success,
    ).toBe(false);
    expect(updateAttendanceRequestSchema.safeParse({ ...body, reason: ' ' }).success).toBe(false);
  });
});
