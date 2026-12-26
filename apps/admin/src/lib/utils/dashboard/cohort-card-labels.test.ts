import type { RiskStudent } from '@/lib/schema/dashboard';

import { getDdayText, getRiskCriteriaText, getRiskReasonText } from './cohort-card-labels';

it('getDdayText: 종류에 맞는 문구를 붙이고 당일과 지난 날을 구분한다', () => {
  expect(getDdayText({ kind: 'END', date: '2026-12-30', days: 14 })).toBe('수료 D-14');
  expect(getDdayText({ kind: 'RECRUIT_END', date: '2026-12-18', days: 0 })).toBe('모집 마감 D-Day');
  expect(getDdayText({ kind: 'START', date: '2026-12-13', days: -3 })).toBe('개강 D+3');
});

it('getRiskReasonText: 해당하는 이유만 순서대로 잇는다', () => {
  const student: RiskStudent = {
    studentId: '65f0a1b2c3d4e5f6a7b8c9d1',
    name: '가짜 수강생',
    attendanceRate: 76.9,
    consecutiveAbsences: 3,
    lateCount: 5,
    reasons: ['LOW_RATE', 'CONSECUTIVE_ABSENCE'],
  };
  expect(getRiskReasonText(student)).toBe('출석률 76.9% · 연속 결석 3일');
  expect(getRiskReasonText({ ...student, reasons: ['LATE_COUNT'] })).toBe('누적 지각 5회');
});

it('getRiskCriteriaText: 운영 설정 값으로 문구를 만든다', () => {
  expect(
    getRiskCriteriaText({ attendanceRateMin: 80, consecutiveAbsenceAlert: 3, lateCountAlert: 4 }),
  ).toBe('위험 기준: 연속 결석 3일 · 누적 지각 4회 · 출석률 80% 미만');
});
