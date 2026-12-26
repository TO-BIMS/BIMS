import type { AttendanceFinalStatus } from '@repo/db/constants';

/** 최근 수업부터 이어진 결석 일수. 미확인도 결석으로 센다 (14번). statuses는 이른 것부터 */
export const countConsecutiveAbsences = (statuses: (AttendanceFinalStatus | null)[]) => {
  let count = 0;
  for (const status of [...statuses].reverse()) {
    if (status !== 'ABSENT' && status !== 'UNCONFIRMED') break;
    count += 1;
  }
  return count;
};
