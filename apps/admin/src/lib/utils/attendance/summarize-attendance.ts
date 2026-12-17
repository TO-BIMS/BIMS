import type { AttendanceFinalStatus } from '@repo/db/constants';

import { calcAttendanceRate } from './calc-attendance-rate';

/** 수업별 최종 결과 → 일수와 출석률. 미확인은 결석과 따로 세고 출석률에서는 결석으로 계산 (14번) */
export const summarizeAttendance = (statuses: (AttendanceFinalStatus | null)[]) => {
  const counts = { present: 0, late: 0, earlyLeave: 0, absent: 0, excused: 0, unconfirmed: 0 };
  for (const status of statuses) {
    if (status === 'PRESENT') counts.present += 1;
    if (status === 'LATE') counts.late += 1;
    if (status === 'EARLY_LEAVE') counts.earlyLeave += 1;
    if (status === 'ABSENT') counts.absent += 1;
    if (status === 'EXCUSED') counts.excused += 1;
    if (status === 'UNCONFIRMED') counts.unconfirmed += 1;
  }
  const classDays = statuses.length;
  return { attendanceRate: calcAttendanceRate({ classDays, ...counts }), classDays, ...counts };
};
