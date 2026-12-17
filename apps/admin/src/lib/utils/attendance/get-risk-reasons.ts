import type { AttendanceFinalStatus } from '@repo/db/constants';

import type { RiskReason } from '@/lib/constants';
import type { OperationSettings } from '@/lib/schema/settings';

import { summarizeAttendance } from './summarize-attendance';

/**
 * 14번 위험 신호(기준 미달) 사유. 보고서·대시보드·기수 상세가 함께 쓴다.
 * statuses는 수업이 이른 것부터, 휴강과 오늘 이후 수업은 빼고 넘긴다.
 */
export const getRiskReasons = (
  statuses: (AttendanceFinalStatus | null)[],
  settings: OperationSettings,
): RiskReason[] => {
  const { attendanceRate, late } = summarizeAttendance(statuses);
  if (attendanceRate === null) return [];

  let consecutiveAbsences = 0;
  for (const status of [...statuses].reverse()) {
    if (status !== 'ABSENT' && status !== 'UNCONFIRMED') break;
    consecutiveAbsences += 1;
  }

  const reasons: RiskReason[] = [];
  if (attendanceRate < settings.attendanceRateMin) reasons.push('LOW_RATE');
  if (consecutiveAbsences >= settings.consecutiveAbsenceAlert) reasons.push('CONSECUTIVE_ABSENCE');
  if (late >= settings.lateCountAlert) reasons.push('LATE_COUNT');
  return reasons;
};
