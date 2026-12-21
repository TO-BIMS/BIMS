import type { CohortMonitor } from '@/lib/schema/cohort-detail';
import type { RiskStudent } from '@/lib/schema/dashboard';
import type { OperationSettings } from '@/lib/schema/settings';

const DDAY_LABELS = { RECRUIT_END: '모집 마감', START: '개강', END: '수료' } as const;

/** 기수 카드 D-day 문구. 예: '수료 D-14', 당일 '수료 D-Day', 지나면 '수료 D+3' */
export const getDdayText = ({ kind, days }: NonNullable<CohortMonitor['dday']>) => {
  const label = DDAY_LABELS[kind];
  if (days === 0) return `${label} D-Day`;
  return days > 0 ? `${label} D-${days}` : `${label} D+${-days}`;
};

/** 위험 신호 이유 문구. 예: '출석률 72% · 연속 결석 3일' */
export const getRiskReasonText = (student: RiskStudent) => {
  const texts: string[] = [];
  for (const reason of student.reasons) {
    if (reason === 'LOW_RATE') texts.push(`출석률 ${student.attendanceRate}%`);
    if (reason === 'CONSECUTIVE_ABSENCE') texts.push(`연속 결석 ${student.consecutiveAbsences}일`);
    if (reason === 'LATE_COUNT') texts.push(`누적 지각 ${student.lateCount}회`);
  }
  return texts.join(' · ');
};

/** 기준 값은 운영 설정(20번)에서 온다 */
export const getRiskCriteriaText = (criteria: OperationSettings) =>
  `위험 기준: 연속 결석 ${criteria.consecutiveAbsenceAlert}일 · 누적 지각 ${criteria.lateCountAlert}회 · 출석률 ${criteria.attendanceRateMin}% 미만`;
