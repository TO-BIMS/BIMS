// 출석률·기준 미달 (docs/specs/14-reports.md, 15-dashboard.md). 보고서·대시보드가 모두 admin이라 여기에 둔다.
// 출석률 = (수업일수 − 결석 − ⌊(지각+조퇴) ÷ LATE_EARLY_PER_ABSENCE⌋) ÷ 수업일수 × 100

/** 지각·조퇴 3회 = 결석 1회 */
export const LATE_EARLY_PER_ABSENCE = 3;
/** 기준 미달 출석률(%), 이 값 미만이면 미달 */
export const ATTENDANCE_RATE_MIN = 80;
/** 기준 미달 연속 결석 일수, 이 값 이상이면 미달 */
export const CONSECUTIVE_ABSENCE_ALERT = 2;
