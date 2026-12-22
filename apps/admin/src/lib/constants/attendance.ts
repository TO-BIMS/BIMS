import type { AttendanceFinalStatus } from '@repo/db/constants';

// 출석률 계산 (docs/specs/14-reports.md). 위험 신호 기준은 운영 설정 값이다(20번, `DEFAULT_OPERATION_SETTINGS`).
// 출석률 = (수업일수 − 결석 − ⌊(지각+조퇴) ÷ LATE_EARLY_PER_ABSENCE⌋) ÷ 수업일수 × 100

/** 지각·조퇴 3회 = 결석 1회 */
export const LATE_EARLY_PER_ABSENCE = 3;

/** 위험 신호 = 보고서 기준 미달 사유 (14번). 판정은 `getRiskReasons` */
export const RISK_REASONS = ['LOW_RATE', 'CONSECUTIVE_ABSENCE', 'LATE_COUNT'] as const;
export type RiskReason = (typeof RISK_REASONS)[number];

/** 출결 결과 이름 (08번, ADM-11) */
export const ATTENDANCE_STATUS_LABELS: Record<AttendanceFinalStatus, string> = {
  PRESENT: '출석',
  LATE: '지각',
  EARLY_LEAVE: '조퇴',
  ABSENT: '결석',
  EXCUSED: '공결',
  UNCONFIRMED: '미확인',
};

/** 미확인 출결의 구분 (08번, ADM-12) */
export const UNCONFIRMED_REASON_LABELS = {
  NO_CHECK_IN: '입실 없음',
  NO_CHECK_OUT: '퇴실 없음',
} as const;
