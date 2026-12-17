import type { EntryResult, ExitResult } from '@repo/db/constants';

type ScanRecord = { checkInAt?: Date | null; checkOutAt?: Date | null } | null;
type ScanSchedule = { startAt: Date; endAt: Date };

export type ScanJudgement =
  { kind: 'ENTRY'; result: EntryResult } | { kind: 'EXIT'; result: ExitResult } | { kind: 'DONE' };

/** 08번 스캔 판정표. 유예 없이 시작·종료 시각 그 순간부터 지각·정상 퇴실 */
export const judgeScan = (
  existing: ScanRecord,
  schedule: ScanSchedule,
  now: Date,
): ScanJudgement => {
  if (!existing?.checkInAt) {
    return { kind: 'ENTRY', result: now < schedule.startAt ? 'PRESENT' : 'LATE' };
  }
  if (!existing.checkOutAt) {
    return { kind: 'EXIT', result: now < schedule.endAt ? 'EARLY_LEAVE' : 'CHECKED_OUT' };
  }
  return { kind: 'DONE' };
};
