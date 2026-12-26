import { LATE_EARLY_PER_ABSENCE } from '@/lib/constants';

type AttendanceCounts = {
  classDays: number;
  late: number;
  earlyLeave: number;
  absent: number;
  unconfirmed: number;
};

/**
 * 14번 출석률(%). 지각·조퇴 3회 = 결석 1회, 공결은 출석, 미확인은 결석.
 * 소수점 첫째 자리까지 반올림. 수업일수가 0이면 null.
 */
export const calcAttendanceRate = (counts: AttendanceCounts): number | null => {
  if (counts.classDays === 0) return null;
  const absences =
    counts.absent +
    counts.unconfirmed +
    Math.floor((counts.late + counts.earlyLeave) / LATE_EARLY_PER_ABSENCE);
  const rate = ((counts.classDays - absences) / counts.classDays) * 100;
  return Math.round(rate * 10) / 10;
};
